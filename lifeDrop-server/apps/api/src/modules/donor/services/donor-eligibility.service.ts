// apps/api/src/modules/donor/services/donor-eligibility.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';

@Injectable()
export class DonorEligibilityService {
  constructor(private readonly prisma: PrismaService) {}

  async checkDonorEligibility(userId: string) {
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
      include: {
        bloodRequestAssignments: {
          where: {
            donatedAt: null,
          },
        },
      },
    });

    if (!donor) {
      throw new NotFoundException('Donor not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    // Check account status
    if (!user?.isActive) {
      return {
        isEligible: false,
        reason: 'Account is inactive',
        donor: {
          id: donor.id,
          firstName: donor.firstName,
          lastName: donor.lastName,
          bloodGroup: donor.bloodGroup,
          status: donor.status,
          isAvailable: donor.isAvailable,
        },
      };
    }

    // Check donor approval status
    if (donor.status !== 'APPROVED') {
      return {
        isEligible: false,
        reason: `Donor status is ${donor.status}`,
        donor: {
          id: donor.id,
          firstName: donor.firstName,
          lastName: donor.lastName,
          bloodGroup: donor.bloodGroup,
          status: donor.status,
        },
      };
    }

    // Check availability
    if (!donor.isAvailable) {
      return {
        isEligible: false,
        reason: 'Donor marked as unavailable',
        donor: {
          id: donor.id,
          firstName: donor.firstName,
          lastName: donor.lastName,
          bloodGroup: donor.bloodGroup,
          isAvailable: donor.isAvailable,
        },
      };
    }

    // Check medical conditions
    if (this.hasDysqualifyingCondition(donor)) {
      return {
        isEligible: false,
        reason: 'Medical conditions prevent donation',
        donor: {
          id: donor.id,
          firstName: donor.firstName,
          lastName: donor.lastName,
          bloodGroup: donor.bloodGroup,
        },
      };
    }

    // Check active assignments (cannot have multiple active requests)
    if (donor.bloodRequestAssignments.length > 0) {
      return {
        isEligible: false,
        reason: 'Already assigned to an active blood request',
        activeAssignments: donor.bloodRequestAssignments.length,
        donor: {
          id: donor.id,
          firstName: donor.firstName,
          lastName: donor.lastName,
          bloodGroup: donor.bloodGroup,
        },
      };
    }

    // Check weight
    if (donor.weight < 45) {
      return {
        isEligible: false,
        reason: 'Weight below minimum requirement (45 kg)',
        donor: {
          id: donor.id,
          firstName: donor.firstName,
          lastName: donor.lastName,
          bloodGroup: donor.bloodGroup,
          weight: donor.weight,
        },
      };
    }

    // Check 90-day waiting period
    if (donor.lastDonationDate) {
      const daysSinceLastDonation = this.daysBetween(
        donor.lastDonationDate,
        new Date(),
      );

      if (daysSinceLastDonation < 90) {
        const daysRemaining = 90 - daysSinceLastDonation;
        const nextEligibleDate = new Date();
        nextEligibleDate.setDate(
          nextEligibleDate.getDate() + daysRemaining,
        );

        return {
          isEligible: false,
          reason: 'Must wait 90 days between donations',
          nextEligibleDate,
          daysRemaining,
          donor: {
            id: donor.id,
            firstName: donor.firstName,
            lastName: donor.lastName,
            bloodGroup: donor.bloodGroup,
            lastDonationDate: donor.lastDonationDate,
          },
        };
      }
    }

    return {
      isEligible: true,
      reason: 'Eligible to donate',
      nextEligibleDate: donor.nextEligibleDate,
      donor: {
        id: donor.id,
        firstName: donor.firstName,
        lastName: donor.lastName,
        bloodGroup: donor.bloodGroup,
        status: donor.status,
        isAvailable: donor.isAvailable,
        lastDonationDate: donor.lastDonationDate,
        totalDonations: donor.totalDonations,
      },
    };
  }

  private hasDysqualifyingCondition(donor: any): boolean {
    return (
      donor.hasHepatitisB ||
      donor.hasHepatitisC ||
      donor.hasHIV ||
      (donor.hasDiabetes && !donor.isDiabetesControlled) ||
      donor.hasHeartDisease ||
      donor.hasMalariaRecent
    );
  }

  private daysBetween(date1: Date, date2: Date): number {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((date2.getTime() - date1.getTime()) / oneDay));
  }
}