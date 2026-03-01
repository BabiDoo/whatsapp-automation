import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/database/prisma.module';
import { QueueService } from './queue.service';
import { QueueAdminController } from './queue-admin.controller';

@Module({
  imports: [PrismaModule],
  providers: [QueueService],
  controllers: [QueueAdminController],
  exports: [QueueService],
})
export class QueueModule { }