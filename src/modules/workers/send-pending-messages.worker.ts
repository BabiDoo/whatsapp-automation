import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { QueueItemStatus, ProviderType } from '@prisma/client';
import { QueueService } from '../queue/queue.service';

@Injectable()
export class SendPendingMessagesWorker implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(SendPendingMessagesWorker.name);
    private timer: NodeJS.Timeout | null = null;
    private isRunning = false;

    constructor(private readonly queueService: QueueService) { }

    onModuleInit() {
        this.timer = setInterval(() => this.tick(), 1000);
        this.logger.log('Worker iniciado: processamento da send_queue (mock).');
    }

    onModuleDestroy() {
        if (this.timer) clearInterval(this.timer);
        this.timer = null;
    }

    private async tick() {
        if (this.isRunning) return;
        this.isRunning = true;

        try {
            const due = await this.queueService.findDuePending(50);
            if (due.length === 0) return;

            const ids = due.map((i) => i.id);

            // claim
            const claim = await this.queueService.markProcessing(ids);
            if (claim.count === 0) return;

            for (const item of due) {
                try {
                    const providerMsgId =
                        item.provider === ProviderType.MOCK ? `mock_${Date.now()}_${item.id.slice(0, 8)}` : null;

                    await this.queueService.markSent(item.id, providerMsgId ?? undefined);

                    this.logger.log(
                        `SENT (mock) queueId=${item.id} contact=${item.contact?.normalizedPhone ?? item.contactId}`,
                    );
                } catch (err) {
                    await this.queueService.markFailed(item.id, err);
                    this.logger.error(`FAILED queueId=${item.id}`, err instanceof Error ? err.stack : undefined);
                }
            }
        } finally {
            this.isRunning = false;
        }
    }
}