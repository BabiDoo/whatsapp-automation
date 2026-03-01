import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/database/prisma.service';
import { CampaignStatus, QueueItemStatus } from '@prisma/client';

@Injectable()
export class CampaignControlService {
    constructor(private readonly prisma: PrismaService) { }

    async pause(campaignId: string) {
        const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
        if (!campaign) throw new NotFoundException('Campaign não encontrada.');

        await this.prisma.campaign.update({
            where: { id: campaignId },
            data: { status: CampaignStatus.PAUSED },
        });

        return { ok: true };
    }

    async cancel(campaignId: string) {
        const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
        if (!campaign) throw new NotFoundException('Campaign não encontrada.');

        await this.prisma.$transaction(async (tx) => {
            await tx.campaign.update({
                where: { id: campaignId },
                data: {
                    status: CampaignStatus.CANCELED,
                    finishedAt: new Date(),
                },
            });

            // Cancela itens futuros ainda pendentes (limpa fila)
            await tx.sendQueue.updateMany({
                where: { campaignId, status: QueueItemStatus.PENDING },
                data: { status: QueueItemStatus.CANCELED, processedAt: new Date(), lastError: 'Canceled by user' },
            });
        });

        return { ok: true };
    }

    async status(campaignId: string) {
        const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
        if (!campaign) throw new NotFoundException('Campaign não encontrada.');

        const grouped = await this.prisma.sendQueue.groupBy({
            by: ['status'],
            where: { campaignId },
            _count: { _all: true },
        });

        const totals = { pending: 0, processing: 0, sent: 0, failed: 0, canceled: 0, total: 0 };

        for (const row of grouped) {
            const count = row._count._all;
            totals.total += count;

            if (row.status === QueueItemStatus.PENDING) totals.pending += count;
            if (row.status === QueueItemStatus.PROCESSING) totals.processing += count;
            if (row.status === QueueItemStatus.SENT) totals.sent += count;
            if (row.status === QueueItemStatus.FAILED) totals.failed += count;
            if (row.status === QueueItemStatus.CANCELED) totals.canceled += count;
        }

        return { id: campaign.id, status: campaign.status, totals };
    }
}
