import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { FlowExecutionsControlService } from './flow-executions-control.service';
import { FlowExecutionStatus } from '@prisma/client';

@Controller('flows')
export class FlowExecutionsControlController {
    constructor(private readonly service: FlowExecutionsControlService) { }

    @Get(':flowId/executions')
    list(@Param('flowId') flowId: string, @Query('status') status?: FlowExecutionStatus) {
        return this.service.listExecutionsByFlow(flowId, status);
    }

    @Post('executions/:executionId/pause')
    pause(@Param('executionId') executionId: string) {
        return this.service.pause(executionId);
    }

    @Post('executions/:executionId/cancel')
    cancel(@Param('executionId') executionId: string) {
        return this.service.cancel(executionId);
    }
}
