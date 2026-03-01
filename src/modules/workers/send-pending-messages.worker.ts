import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { QueueService } from '../queue/queue.service';
import { DispatchService } from '../dispatch/dispatch.service';
import { QueueItemType } from '@prisma/client';
import { FlowRunnerService } from '../flows/flow-runner.service';

@Injectable()
export class SendPendingMessagesWorker implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(SendPendingMessagesWorker.name);
    private timer: NodeJS.Timeout | null = null;
    private isRunning = false;

    constructor(
        private readonly queueService: QueueService,
        private readonly dispatchService: DispatchService,
        private readonly flowRunnerService: FlowRunnerService,
    ) { }

    onModuleInit() {
        this.timer = setInterval(() => this.tick(), 1000);
        this.logger.log('Worker iniciado: processamento da send_queue (Dispatch + Provider).');
    }

    onModuleDestroy() {
        if (this.timer) clearInterval(this.timer);
        this.timer = null;
    }

    private async tick() {
        if (this.isRunning) return;
        this.isRunning = true;

        try {
            // ✅ Sprint 5: claim só do que é "runnable" (respeita pause/cancel)
            const claimed = await this.queueService.claimDueRunnable(50);
            if (claimed.length === 0) return;

            for (const item of claimed) {
                try {
                    const { providerMessageId } = await this.dispatchService.sendQueueItem(item as any);

                    await this.queueService.markSent(item.id, providerMessageId);

                    if (item.type === QueueItemType.FLOW_STEP_MESSAGE) {
                        await this.flowRunnerService.onQueueItemSent(item.id);
                    }

                    this.logger.log(`SENT queueId=${item.id} contact=${item.contact?.normalizedPhone ?? item.contactId}`);
                } catch (err) {
                    await this.queueService.markFailedWithRetry(item.id, err);

                    this.logger.error(`FAILED queueId=${item.id}`, err instanceof Error ? err.stack : undefined);
                }
            }
        } finally {
            this.isRunning = false;
        }
    }
}