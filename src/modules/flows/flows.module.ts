import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/database/prisma.module';
import { QueueModule } from '../queue/queue.module';
import { FlowsController } from './flows.controller';
import { FlowsService } from './flows.service';
import { FlowRunnerService } from './flow-runner.service';
import { FlowExecutionsControlController } from './flow-executions-control.controller';
import { FlowExecutionsControlService } from './flow-executions-control.service';

@Module({
  imports: [PrismaModule, QueueModule],
  controllers: [FlowsController, FlowExecutionsControlController],
  providers: [FlowsService, FlowRunnerService, FlowExecutionsControlService],
  exports: [FlowRunnerService],
})
export class FlowsModule { }
