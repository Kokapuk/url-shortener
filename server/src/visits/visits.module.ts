import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { VisitsService } from './visits.service';

@Module({
  imports: [PrismaModule],
  providers: [VisitsService],
})
export class VisitsModule {}
