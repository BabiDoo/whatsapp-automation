import { Module } from '@nestjs/common';
import { DispatchService } from './dispatch.service';
import { ProvidersModule } from '../providers/providers.module';
import { PrismaModule } from 'src/common/database/prisma.module';

@Module({
  imports: [PrismaModule, ProvidersModule],
  providers: [DispatchService],
  exports: [DispatchService],
})
export class DispatchModule { }