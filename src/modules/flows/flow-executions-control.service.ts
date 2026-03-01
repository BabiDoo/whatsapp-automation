import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/database/prisma.service';
import { FlowExecutionStatus, QueueItemStatus, StepExecutionStatus } from '@prisma/client';

@Injectable()
export class FlowExecutionsControlService {
    constructor(private readonly prisma: PrismaService) { }

    async pause(executionId: string) {
        const execution = await this.prisma.flowExecution.findUnique({ where: { id: executionId } });
        if (!execution) throw new NotFoundException('FlowExecution não encontrada.');

        await this.prisma.flowExecution.update({
            where: { id: executionId },
            data: { status: FlowExecutionStatus.PAUSED },
        });

        return { ok: true };
    }

    async cancel(executionId: string) {
        const execution = await this.prisma.flowExecution.findUnique({ where: { id: executionId } });
        if (!execution) throw new NotFoundException('FlowExecution não encontrada.');

        await this.prisma.$transaction(async (tx) => {
            await tx.flowExecution.update({
                where: { id: executionId },
                data: {
                    status: FlowExecutionStatus.CANCELED,
                    finishedAt: new Date(),
                    lastError: 'Canceled by user',
                },
            });

            await tx.flowExecutionStep.updateMany({
                where: { flowExecutionId: executionId, status: StepExecutionStatus.PENDING },
                data: { status: StepExecutionStatus.CANCELED, lastError: 'Canceled by user' },
            });

            await tx.sendQueue.updateMany({
                where: { flowExecutionId: executionId, status: QueueItemStatus.PENDING },
                data: { status: QueueItemStatus.CANCELED, processedAt: new Date(), lastError: 'Canceled by user' },
            });
        });

        return { ok: true };
    }

    async listExecutionsByFlow(flowId: string, status?: FlowExecutionStatus) {
        return this.prisma.flowExecution.findMany({
            where: { flowId, ...(status ? { status } : {}) },
            orderBy: { createdAt: 'desc' },
            include: { contact: true },
        });
    }
}
