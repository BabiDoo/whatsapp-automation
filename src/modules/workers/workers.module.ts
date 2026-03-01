import { Module } from '@nestjs/common';
import { SendPendingMessagesWorker } from './send-pending-messages.worker';

import { QueueModule } from '../queue/queue.module';
import { DispatchModule } from '../dispatch/dispatch.module';
import { FlowsModule } from '../flows/flows.module';

@Module({
    imports: [QueueModule, DispatchModule, FlowsModule],
    providers: [SendPendingMessagesWorker],
})
export class WorkersModule { }
