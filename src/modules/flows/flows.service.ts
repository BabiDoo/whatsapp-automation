import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/database/prisma.service';
import { FlowExecutionStatus, QueueItemStatus, QueueItemType, StepExecutionStatus } from '@prisma/client';

@Injectable()
export class FlowsService {
    constructor(private readonly prisma: PrismaService) { }

    async createFlow(data: { name: string; description?: string }) {
        return this.prisma.flow.create({
            data: {
                name: data.name,
                description: data.description,
            },
        });
    }

    async createStep(flowId: string, data: { stepOrder: number; message: string; delaySecondsFromPrevious: number }) {
        const flow = await this.prisma.flow.findUnique({ where: { id: flowId } });
        if (!flow) throw new NotFoundException('Flow not found');

        // Check if stepOrder already exists
        const existing = await this.prisma.flowStep.findUnique({
            where: {
                flowId_stepOrder: {
                    flowId,
                    stepOrder: data.stepOrder,
                },
            },
        });
        if (existing) throw new BadRequestException('Step order already exists for this flow');

        return this.prisma.flowStep.create({
            data: {
                flowId,
                stepOrder: data.stepOrder,
                message: data.message,
                delaySecondsFromPrevious: data.delaySecondsFromPrevious,
            },
        });
    }

    async startFlowWithList(flowId: string, listId: string) {
        const flow = await this.prisma.flow.findUnique({
            where: { id: flowId },
            include: { steps: { where: { isActive: true }, orderBy: { stepOrder: 'asc' }, take: 1 } },
        });
        if (!flow) throw new NotFoundException('Flow not found');
        if (flow.steps.length === 0) throw new BadRequestException('Flow has no active steps');

        const firstStep = flow.steps[0];

        const listContacts = await this.prisma.listContact.findMany({
            where: { listId, contact: { isActive: true } },
            include: { contact: true },
        });

        if (listContacts.length === 0) return { started: 0 };

        const now = new Date();
        const scheduledAt = new Date(now.getTime() + firstStep.delaySecondsFromPrevious * 1000);

        let count = 0;

        await this.prisma.$transaction(async (tx) => {
            for (const item of listContacts) {
                // Create FlowExecution
                const execution = await tx.flowExecution.create({
                    data: {
                        flowId,
                        contactId: item.contactId,
                        status: FlowExecutionStatus.ACTIVE,
                        currentStepOrder: firstStep.stepOrder,
                        nextExecutionAt: scheduledAt,
                    },
                });

                // Create FlowExecutionStep (Step 1)
                const execStep = await tx.flowExecutionStep.create({
                    data: {
                        flowExecutionId: execution.id,
                        flowStepId: firstStep.id,
                        status: StepExecutionStatus.PENDING,
                        scheduledAt,
                    },
                });

                // Add to SendQueue
                await tx.sendQueue.create({
                    data: {
                        type: QueueItemType.FLOW_STEP_MESSAGE,
                        status: QueueItemStatus.PENDING,
                        contactId: item.contactId,
                        flowId,
                        flowExecutionId: execution.id,
                        flowExecutionStepId: execStep.id,
                        message: firstStep.message,
                        scheduledAt,
                    },
                });

                count++;
            }
        });

        return { started: count };
    }
}
