import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './common/database/prisma.module';

import { HealthModule } from './modules/health/health.module';
import { ContactsModule } from './modules/contacts/contacts.module';
import { ListsModule } from './modules/lists/lists.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { QueueModule } from './modules/queue/queue.module';
import { WorkersModule } from './modules/workers/workers.module';
import { FlowsModule } from './modules/flows/flows.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,

    HealthModule,
    ContactsModule,
    ListsModule,
    CampaignsModule,
    QueueModule,
    WorkersModule,
    FlowsModule,
  ],
})
export class AppModule { }