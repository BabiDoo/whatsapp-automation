import { Controller, Get, Param, Post } from '@nestjs/common';
import { CampaignControlService } from './campaign-control.service';

@Controller('campaigns')
export class CampaignControlController {
    constructor(private readonly service: CampaignControlService) { }

    @Post(':id/pause')
    pause(@Param('id') id: string) {
        return this.service.pause(id);
    }

    @Post(':id/cancel')
    cancel(@Param('id') id: string) {
        return this.service.cancel(id);
    }

    @Get(':id/status')
    status(@Param('id') id: string) {
        return this.service.status(id);
    }
}
