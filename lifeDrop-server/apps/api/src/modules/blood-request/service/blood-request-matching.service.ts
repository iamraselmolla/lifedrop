// apps/api/src/modules/blood-request/services/blood-request-matching.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DonorEligibilityService } from '@/modules/donor/services/donor-eligibility.service';
import { MatchDonorsDto } from '../dto/blood-request.dto';

@Injectable()
export class BloodRequestMatchingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eligibilityService: DonorEligibilityService,
  ) {}

  async matchDonorsForRequest(requestId: string, dto: MatchDonorsDto) {
    const request = await this.prisma.bloodRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Blood request not found');
    }

    // Find potential donors
    const potentialDonors = await this.findPotentialDonors(
      request.bloodGroup,
      request.district,
      dto.radiusKm,
    );

    // Filter for eligible donors
    const eligibleDonors = [];

    for (const donor of potentialDonors) {
      const eligibility =
        await this.eligibilityService.checkDonorEligibility(donor.userId);

      if (eligibility.isEligible) {
        eligibleDonors.push({
          donorId: donor.id,
          donorName: `${donor.firstName} ${donor.lastName}`,
          bloodGroup: donor.bloodGroup,
          district: donor.district,
          totalDonations: donor.totalDonations,
          lastDonationDate: donor.lastDonationDate,
          profilePhoto: donor.profilePhoto,
          phone: donor.user.phone,
          eligibilityScore: this.calculateEligibilityScore(donor),
        });
      }
    }

    // Sort by eligibility score (priority to experienced donors)
    eligibleDonors.sort((a, b) => b.eligibilityScore - a.eligibilityScore);

    // Limit to required number of donors
    const matchedDonors = eligibleDonors.slice(0, request.requiredBags);

    return {
      requestId,
      requiredBags: request.requiredBags,
      matchedDonors,
      matchCount: matchedDonors.length,
      totalEligible: eligibleDonors.length,
      recommendation: this.getRecommendation(
        matchedDonors.length,
        request.requiredBags,
      ),
    };
  }

  private async findPotentialDonors(bloodGroup: string, district: string, radiusKm?: number) {
    // Get eligible donors with matching blood group
    const donors = await this.prisma.donor.findMany({
      where: {
        bloodGroup: bloodGroup as any,
        status: 'APPROVED',
        isAvailable: true,
        user: {
          isActive: true,
        },
        // For now, filter by district. TODO: Add actual geolocation search
        district,
      },
      include: {
        user: {
          select: {
            id: true,
            phone: true,
            isActive: true,
          },
        },
        bloodRequestAssignments: {
          where: {
            donatedAt: null,
          },
        },
      },
      orderBy: { totalDonations: 'desc' },
      take: 100,
    });

    // Filter out donors with active assignments
    return donors.filter((donor) => donor.bloodRequestAssignments.length === 0);
  }

  private calculateEligibilityScore(donor: any): number {
    let score = 100;

    // Experience bonus (up to 20 points)
    score += Math.min(donor.totalDonations * 2, 20);

    // Recent donation bonus (5 points if donated in last 6 months)
    if (donor.lastDonationDate) {
      const daysSinceLastDonation = this.daysBetween(
        donor.lastDonationDate,
        new Date(),
      );
      if (daysSinceLastDonation < 180) {
        score += 5;
      }
    }

    // New donor bonus (10 points)
    if (!donor.lastDonationDate) {
      score += 10;
    }

    return score;
  }

  private daysBetween(date1: Date, date2: Date): number {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((date2.getTime() - date1.getTime()) / oneDay));
  }

  private getRecommendation(
    matched: number,
    required: number,
  ): {
    status: 'success' | 'partial' | 'insufficient';
    message: string;
  } {
    if (matched >= required) {
      return {
        status: 'success',
        message: `Found ${matched} eligible donors for ${required} bags needed`,
      };
    }

    if (matched > 0) {
      return {
        status: 'partial',
        message: `Only found ${matched} out of ${required} required donors. Expand search radius or wait for more donors to become available.`,
      };
    }

    return {
      status: 'insufficient',
      message: `No eligible donors found. Try expanding the search or changing priority.`,
    };
  }
}