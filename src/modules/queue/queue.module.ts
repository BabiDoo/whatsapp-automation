import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/common/database/prisma.module';
import { QueueService } from './queue.service';

@Module({
  imports: [PrismaModule],
  providers: [QueueService],
  exports: [QueueService],
})
export class QueueModule { }