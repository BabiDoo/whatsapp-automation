import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/database/prisma.module';
import { QueueModule } from '../queue/queue.module';
import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';

@Module({
  imports: [PrismaModule, QueueModule],
  controllers: [CampaignsController],
  providers: [CampaignsService],
})
export class CampaignsModule { }