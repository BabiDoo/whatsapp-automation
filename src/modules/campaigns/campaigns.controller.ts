import { Body, Controller, Param, Post } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { StartCampaignDto } from './dto/start-campaign.dto';

@Controller('campaigns')
export class CampaignsController {
    constructor(private readonly campaignsService: CampaignsService) { }

    @Post()
    async create(@Body() dto: CreateCampaignDto) {
        return this.campaignsService.create(dto);
    }

    @Post(':id/start')
    async start(@Param('id') id: string, @Body() dto: StartCampaignDto) {
        return this.campaignsService.start(id, dto);
    }
}