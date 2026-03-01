import { Controller, Get, Param, Query } from '@nestjs/common';
import { QueueService } from './queue.service';
import { QueueItemStatus } from '@prisma/client';

@Controller('queue')
export class QueueAdminController {
    constructor(private readonly queue: QueueService) { }

    @Get('pending')
    pending(@Query('take') take = '50', @Query('skip') skip = '0') {
        return this.queue.listByStatus(QueueItemStatus.PENDING, Number(take), Number(skip));
    }

    @Get('processed')
    processed(@Query('take') take = '50', @Query('skip') skip = '0') {
        return this.queue.listProcessed(Number(take), Number(skip));
    }

    @Get('failed')
    failed(@Query('take') take = '50', @Query('skip') skip = '0') {
        return this.queue.listByStatus(QueueItemStatus.FAILED, Number(take), Number(skip));
    }

    @Get('by-contact/:contactId')
    byContact(@Param('contactId') contactId: string, @Query('take') take = '51', @Query('skip') skip = '0') {
        return this.queue.listByContact(contactId, Number(take), Number(skip));
    }

    @Get('by-flow/:flowId')
    byFlow(@Param('flowId') flowId: string, @Query('take') take = '50', @Query('skip') skip = '0') {
        return this.queue.listByFlow(flowId, Number(take), Number(skip));
    }
}
