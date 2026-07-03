// apps/api/src/modules/donation/donation.module.ts

import { Module } from '@nestjs/common';
import { DonationController } from './donation.controller';
import { DonationService } from './donation.service';
import { DonationApprovalService } from './services/donation-approval.service';
import { DonationEditService } from './services/donation-edit.service';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { DonorModule } from '@/modules/donor/donor.module';

@Module({
  imports: [PrismaModule, DonorModule],
  controllers: [DonationController],
  providers: [DonationService, DonationApprovalService, DonationEditService],
  exports: [DonationService, DonationApprovalService],
})
export class DonationModule {}