import { Body, Controller, Param, Post } from '@nestjs/common';
import { FlowsService } from './flows.service';

@Controller('flows')
export class FlowsController {
    constructor(private readonly flowsService: FlowsService) { }

    @Post()
    createFlow(@Body() data: { name: string; description?: string }) {
        return this.flowsService.createFlow(data);
    }

    @Post(':flowId/steps')
    createStep(
        @Param('flowId') flowId: string,
        @Body() data: { stepOrder: number; message: string; delaySecondsFromPrevious: number },
    ) {
        return this.flowsService.createStep(flowId, data);
    }

    @Post(':flowId/start-with-list/:listId')
    startFlowWithList(@Param('flowId') flowId: string, @Param('listId') listId: string) {
        return this.flowsService.startFlowWithList(flowId, listId);
    }
}
