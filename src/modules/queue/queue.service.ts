import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/database/prisma.service';
import { ProviderType, QueueItemStatus, QueueItemType } from '@prisma/client';

type EnqueueCampaignMessageInput = {
    contactId: string;
    campaignId: string;
    provider: ProviderType;
    message: string;
    scheduledAt: Date;
};

@Injectable()
export class QueueService {
    constructor(private readonly prisma: PrismaService) { }

    async enqueueCampaignMessagesBulk(items: EnqueueCampaignMessageInput[]) {
        if (items.length === 0) return { count: 0 };

        const result = await this.prisma.sendQueue.createMany({
            data: items.map((i) => ({
                type: QueueItemType.CAMPAIGN_MESSAGE,
                status: QueueItemStatus.PENDING,
                contactId: i.contactId,
                campaignId: i.campaignId,
                provider: i.provider,
                message: i.message,
                scheduledAt: i.scheduledAt,
                maxAttempts: 3,
            })),
        });

        return { count: result.count };
    }

    async findDuePending(limit = 50) {
        const now = new Date();
        return this.prisma.sendQueue.findMany({
            where: {
                status: QueueItemStatus.PENDING,
                scheduledAt: { lte: now },
            },
            orderBy: { scheduledAt: 'asc' },
            take: limit,
            include: {
                contact: true,
                campaign: true,
            },
        });
    }

    async claimDuePending(limit = 50) {
        return this.prisma.$transaction(async (tx) => {
            const now = new Date();

            const due = await tx.sendQueue.findMany({
                where: {
                    status: QueueItemStatus.PENDING,
                    scheduledAt: { lte: now },
                },
                orderBy: { scheduledAt: 'asc' },
                take: limit,
                include: {
                    contact: true,
                    campaign: true,
                    flow: true,
                    flowExecution: true,
                    flowExecutionStep: true,
                },
            });

            if (due.length === 0) return [];

            const ids = due.map((i) => i.id);

            // Marca PROCESSING somente se ainda estiver PENDING (protege contra corrida)
            await tx.sendQueue.updateMany({
                where: {
                    id: { in: ids },
                    status: QueueItemStatus.PENDING,
                },
                data: {
                    status: QueueItemStatus.PROCESSING,
                    processingStartedAt: now,
                },
            });

            const claimed = await tx.sendQueue.findMany({
                where: {
                    id: { in: ids },
                    status: QueueItemStatus.PROCESSING,
                },
                include: {
                    contact: true,
                    campaign: true,
                    flow: true,
                    flowExecution: true,
                    flowExecutionStep: true,
                },
            });

            return claimed;
        });
    }

    async markProcessing(ids: string[]) {
        if (ids.length === 0) return { count: 0 };

        const now = new Date();
        const res = await this.prisma.sendQueue.updateMany({
            where: {
                id: { in: ids },
                status: QueueItemStatus.PENDING,
            },
            data: {
                status: QueueItemStatus.PROCESSING,
                processingStartedAt: now,
            },
        });

        return { count: res.count };
    }

    async markSent(sendQueueId: string, providerMessageId?: string) {
        const now = new Date();

        return this.prisma.sendQueue.update({
            where: { id: sendQueueId },
            data: {
                status: QueueItemStatus.SENT,
                processedAt: now,
                providerMessageId: providerMessageId ?? null,
                lastError: null,
            },
            include: { contact: true },
        });
    }


    async markFailedWithRetry(sendQueueId: string, error: unknown) {
        const message =
            error instanceof Error ? error.message : typeof error === 'string' ? error : 'Unknown error';

        const now = new Date();

        const current = await this.prisma.sendQueue.findUnique({
            where: { id: sendQueueId },
            select: { id: true, attempts: true, maxAttempts: true },
        });

        if (!current) return null;

        const nextAttempts = current.attempts + 1;

        // Excedeu tentativas? então falha definitivo
        if (nextAttempts >= current.maxAttempts) {
            return this.prisma.sendQueue.update({
                where: { id: sendQueueId },
                data: {
                    status: QueueItemStatus.FAILED,
                    processedAt: now,
                    attempts: nextAttempts,
                    lastError: message,
                },
                include: { contact: true },
            });
        }

        // Retry: volta para PENDING e reagenda
        const backoffSeconds = this.computeBackoffSeconds(nextAttempts);
        const nextSchedule = new Date(Date.now() + backoffSeconds * 1000);

        return this.prisma.sendQueue.update({
            where: { id: sendQueueId },
            data: {
                status: QueueItemStatus.PENDING,
                attempts: nextAttempts,
                lastError: message,
                scheduledAt: nextSchedule,

                processingStartedAt: null,
                processedAt: null,
            },
            include: { contact: true },
        });
    }

    private computeBackoffSeconds(attempt: number) {
        if (attempt <= 1) return 60;
        if (attempt === 2) return 300;
        if (attempt === 3) return 900;
        return 1800;
    }
}