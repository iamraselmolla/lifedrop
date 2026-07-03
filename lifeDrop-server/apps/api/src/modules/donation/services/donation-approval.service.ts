// apps/api/src/modules/donation/services/donation-approval.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DonorService } from '@/modules/donor/donor.service';
import { ApproveDonationDto } from '../dto/donation.dto';
import { DonationHistoryStatus } from '@prisma/client';

@Injectable()
export class DonationApprovalService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly donorService: DonorService,
  ) {}

  async approveDonation(
    donationId: string,
    adminId: string,
    dto: ApproveDonationDto,
  ) {
    const donation = await this.prisma.donationHistory.findUnique({
      where: { id: donationId },
      include: { donor: true },
    });

    if (!donation) {
      throw new NotFoundException('Donation history not found');
    }

    if (donation.status !== DonationHistoryStatus.PENDING) {
      throw new BadRequestException(
        `Cannot approve donation with status ${donation.status}`,
      );
    }

    // Approve donation
    const approvedDonation = await this.prisma.donationHistory.update({
      where: { id: donationId },
      data: {
        status: DonationHistoryStatus.APPROVED,
        approvedAt: new Date(),
        approvedBy: adminId,
        editableUntil: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
      },
      include: {
        donor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            totalDonations: true,
          },
        },
      },
    });

    // Update donor statistics
    await this.donorService.incrementDonationCount(donation.donorId);

    // Calculate and update next eligible date
    const nextEligible = new Date(donation.donationDate);
    nextEligible.setDate(nextEligible.getDate() + 90);
    await this.donorService.calculateNextEligibleDate(
      donation.donorId,
      nextEligible,
    );

    // TODO: Send notification to donor

    return {
      message: 'Donation approved successfully',
      donation: approvedDonation,
    };
  }

  async rejectDonation(
    donationId: string,
    adminId: string,
    reason: string,
  ) {
    const donation = await this.prisma.donationHistory.findUnique({
      where: { id: donationId },
      include: { donor: true },
    });

    if (!donation) {
      throw new NotFoundException('Donation history not found');
    }

    if (donation.status !== DonationHistoryStatus.PENDING) {
      throw new BadRequestException(
        `Cannot reject donation with status ${donation.status}`,
      );
    }

    // Reject donation
    const rejectedDonation = await this.prisma.donationHistory.update({
      where: { id: donationId },
      data: {
        status: DonationHistoryStatus.REJECTED,
        rejectionReason: reason,
        approvedBy: adminId,
      },
      include: {
        donor: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // TODO: Send notification to donor with rejection reason

    return {
      message: 'Donation rejected',
      donation: rejectedDonation,
      rejectionReason: reason,
    };
  }

  async getDonorApprovedDonations(donorId: string) {
    return this.prisma.donationHistory.findMany({
      where: {
        donorId,
        status: DonationHistoryStatus.APPROVED,
      },
      orderBy: { donationDate: 'desc' },
    });
  }

  async getTotalApprovedUnits(donorId: string): Promise<number> {
    const result = await this.prisma.donationHistory.aggregate({
      where: {
        donorId,
        status: DonationHistoryStatus.APPROVED,
      },
      _sum: {
        units: true,
      },
    });

    return result._sum.units || 0;
  }
}