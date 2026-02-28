import { Module } from '@nestjs/common';
import { SendPendingMessagesWorker } from './send-pending-messages.worker';

import { QueueModule } from '../queue/queue.module';
import { DispatchModule } from '../dispatch/dispatch.module';

@Module({
    imports: [QueueModule, DispatchModule],
    providers: [SendPendingMessagesWorker],
})
export class WorkersModule { }
