import { Injectable } from '@nestjs/common';
import {
    FlowExecutionStatus,
    QueueItemStatus,
    QueueItemType,
    StepExecutionStatus,
} from '@prisma/client';
import { PrismaService } from 'src/common/database/prisma.service';

@Injectable()
export class FlowRunnerService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Chamado pelo worker quando um item FLOW_STEP_MESSAGE foi enviado com sucesso.
     * Responsável por criar a próxima FlowExecutionStep + novo SendQueue,
     * ou finalizar a execução se acabou o template.
     */
    async onQueueItemSent(sendQueueId: string) {
        const queueItem = await this.prisma.sendQueue.findUnique({
            where: { id: sendQueueId },
            include: {
                flowExecutionStep: {
                    include: {
                        flowStep: true,
                        flowExecution: true,
                    },
                },
            },
        });

        if (!queueItem) return;
        if (queueItem.type !== QueueItemType.FLOW_STEP_MESSAGE) return;
        if (queueItem.status !== QueueItemStatus.SENT) return;

        if (!queueItem.flowExecutionId || !queueItem.flowId || !queueItem.flowExecutionStepId) return;
        if (!queueItem.flowExecutionStep) return;

        const currentStepOrder = queueItem.flowExecutionStep.flowStep.stepOrder;

        // próxima etapa do template
        const nextStep = await this.prisma.flowStep.findFirst({
            where: {
                flowId: queueItem.flowId,
                isActive: true,
                stepOrder: { gt: currentStepOrder },
            },
            orderBy: { stepOrder: 'asc' },
        });

        const now = new Date();

        if (!nextStep) {
            // acabou o fluxo -> finaliza execução
            await this.prisma.flowExecution.update({
                where: { id: queueItem.flowExecutionId },
                data: {
                    status: FlowExecutionStatus.COMPLETED,
                    finishedAt: now,
                    nextExecutionAt: null,
                },
            });
            return;
        }

        const scheduledAt = new Date(now.getTime() + nextStep.delaySecondsFromPrevious * 1000);

        await this.prisma.$transaction(async (tx) => {
            // cria a próxima etapa da execução
            const nextExecStep = await tx.flowExecutionStep.create({
                data: {
                    flowExecutionId: queueItem.flowExecutionId!,
                    flowStepId: nextStep.id,
                    status: StepExecutionStatus.PENDING,
                    scheduledAt,
                },
            });

            // agenda envio da próxima etapa
            await tx.sendQueue.create({
                data: {
                    type: QueueItemType.FLOW_STEP_MESSAGE,
                    status: QueueItemStatus.PENDING,
                    contactId: queueItem.contactId,
                    flowId: queueItem.flowId!,
                    flowExecutionId: queueItem.flowExecutionId!,
                    flowExecutionStepId: nextExecStep.id,
                    message: nextStep.message,
                    scheduledAt,
                },
            });

            // atualiza execução
            await tx.flowExecution.update({
                where: { id: queueItem.flowExecutionId! },
                data: {
                    status: FlowExecutionStatus.ACTIVE,
                    currentStepOrder: nextStep.stepOrder,
                    nextExecutionAt: scheduledAt,
                },
            });
        });
    }
}
