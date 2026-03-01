import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/database/prisma.module';
import { QueueModule } from '../queue/queue.module';
import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';
import { CampaignControlController } from './campaign-control.controller';
import { CampaignControlService } from './campaign-control.service';

@Module({
  imports: [PrismaModule, QueueModule],
  controllers: [CampaignsController, CampaignControlController],
  providers: [CampaignsService, CampaignControlService],
})
export class CampaignsModule { }