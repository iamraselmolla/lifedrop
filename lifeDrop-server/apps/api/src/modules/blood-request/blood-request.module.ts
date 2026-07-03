// apps/api/src/modules/blood-request/blood-request.module.ts

import { Module } from '@nestjs/common';
import { BloodRequestController } from './blood-request.controller';
import { BloodRequestService } from './blood-request.service';
import { BloodRequestMatchingService } from './services/blood-request-matching.service';
import { BloodRequestAssignmentService } from './services/blood-request-assignment.service';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { DonorModule } from '@/modules/donor/donor.module';

@Module({
  imports: [PrismaModule, DonorModule],
  controllers: [BloodRequestController],
  providers: [
    BloodRequestService,
    BloodRequestMatchingService,
    BloodRequestAssignmentService,
  ],
  exports: [BloodRequestService, BloodRequestMatchingService],
})
export class BloodRequestModule {}