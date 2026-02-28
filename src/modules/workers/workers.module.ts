import { Module } from '@nestjs/common';
import { QueueModule } from '../queue/queue.module';
import { SendPendingMessagesWorker } from './send-pending-messages.worker';

@Module({
    imports: [QueueModule],
    providers: [SendPendingMessagesWorker],
})
export class WorkersModule { }