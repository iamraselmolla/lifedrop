// apps/api/src/modules/donor/donor.module.ts

import { Module } from '@nestjs/common';
import { DonorController } from './donor.controller';
import { DonorService } from './donor.service';
import { DonorEligibilityService } from './services/donor-eligibility.service';
import { DonorBadgeService } from './services/donor-badge.service';
import { PrismaModule } from '@/common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DonorController],
  providers: [DonorService, DonorEligibilityService, DonorBadgeService],
  exports: [DonorService, DonorEligibilityService, DonorBadgeService],
})
export class DonorModule {}