import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/database/prisma.service';
import { Prisma, ProviderType, QueueItemStatus, QueueItemType } from '@prisma/client';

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

        // createMany é muito mais rápido do que criar 1 por 1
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

    /**
     * "Claim" simples para evitar 2 workers processarem o mesmo item.
     * Estratégia: pegamos IDs e tentamos fazer updateMany condicionando status=PENDING.
     */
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

        return this.prisma.$transaction(async (tx) => {
            const updated = await tx.sendQueue.update({
                where: { id: sendQueueId },
                data: {
                    status: QueueItemStatus.SENT,
                    processedAt: now,
                    providerMessageId: providerMessageId ?? null,
                    lastError: null,
                },
                include: { contact: true },
            });

            // Log do envio (mesmo sendo mock)
            await tx.sendLog.create({
                data: {
                    sendQueueId: updated.id,
                    contactId: updated.contactId,
                    provider: updated.provider,
                    status: updated.status,
                    phone: updated.contact.phone,
                    message: updated.message,
                    providerMessageId: updated.providerMessageId,
                    error: null,
                },
            });

            return updated;
        });
    }

    async markFailed(sendQueueId: string, error: unknown) {
        const now = new Date();
        const message =
            error instanceof Error ? error.message : typeof error === 'string' ? error : 'Unknown error';

        return this.prisma.$transaction(async (tx) => {
            const updated = await tx.sendQueue.update({
                where: { id: sendQueueId },
                data: {
                    status: QueueItemStatus.FAILED,
                    processedAt: now,
                    attempts: { increment: 1 },
                    lastError: message,
                },
                include: { contact: true },
            });

            await tx.sendLog.create({
                data: {
                    sendQueueId: updated.id,
                    contactId: updated.contactId,
                    provider: updated.provider,
                    status: updated.status,
                    phone: updated.contact.phone,
                    message: updated.message,
                    providerMessageId: updated.providerMessageId,
                    error: message,
                },
            });

            return updated;
        });
    }
}