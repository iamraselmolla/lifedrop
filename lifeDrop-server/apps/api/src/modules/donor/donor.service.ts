// apps/api/src/modules/donor/donor.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DonorEligibilityService } from './services/donor-eligibility.service';
import { DonorBadgeService } from './services/donor-badge.service';
import {
  CreateDonorDto,
  UpdateDonorProfileDto,
  DonorListQueryDto,
  UpdateDonorMedicalInfoDto,
} from './dto/donor.dto';
import { BloodGroup, DonorStatus } from '@prisma/client';

@Injectable()
export class DonorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eligibilityService: DonorEligibilityService,
    private readonly badgeService: DonorBadgeService,
  ) {}

  async getDonorByUserId(userId: string) {
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            isActive: true,
            lastLogin: true,
          },
        },
      },
    });

    if (!donor) {
      throw new NotFoundException('Donor profile not found');
    }

    const eligibility = await this.eligibilityService.checkDonorEligibility(
      userId,
    );

    return { donor, eligibility };
  }

  async getDonorById(donorId: string) {
    const donor = await this.prisma.donor.findUnique({
      where: { id: donorId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            isActive: true,
            lastLogin: true,
            createdAt: true,
          },
        },
        donationHistories: {
          select: {
            id: true,
            patientName: true,
            hospital: true,
            donationDate: true,
            status: true,
          },
          orderBy: { donationDate: 'desc' },
          take: 5,
        },
      },
    });

    if (!donor) {
      throw new NotFoundException('Donor not found');
    }

    const eligibility = await this.eligibilityService.checkDonorEligibility(
      donor.userId,
    );

    return { donor, eligibility };
  }

  async updateDonorProfile(userId: string, dto: UpdateDonorProfileDto) {
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
    });

    if (!donor) {
      throw new NotFoundException('Donor profile not found');
    }

    // Can only update specific fields
    const updatedDonor = await this.prisma.donor.update({
      where: { id: donor.id },
      data: {
        address: dto.address || donor.address,
        emergencyContactName: dto.emergencyContactName || donor.emergencyContactName,
        emergencyContactPhone: dto.emergencyContactPhone || donor.emergencyContactPhone,
        profilePhoto: dto.profilePhoto || donor.profilePhoto,
      },
      include: {
        user: {
          select: {
            email: true,
            phone: true,
          },
        },
      },
    });

    return {
      message: 'Donor profile updated successfully',
      donor: updatedDonor,
    };
  }

  async toggleDonorAvailability(userId: string, isAvailable: boolean) {
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
    });

    if (!donor) {
      throw new NotFoundException('Donor profile not found');
    }

    const updatedDonor = await this.prisma.donor.update({
      where: { id: donor.id },
      data: { isAvailable },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        bloodGroup: true,
        isAvailable: true,
        updatedAt: true,
      },
    });

    return {
      message: `Availability updated to ${isAvailable ? 'available' : 'unavailable'}`,
      donor: updatedDonor,
    };
  }

  async listDonors(query: DonorListQueryDto) {
    const {
      page = 1,
      limit = 20,
      bloodGroup,
      status,
      isAvailable,
      district,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    const where = {
      AND: [
        bloodGroup ? { bloodGroup } : {},
        status ? { status } : {},
        isAvailable !== undefined ? { isAvailable } : {},
        district ? { district } : {},
        search
          ? {
              OR: [
                {
                  firstName: { contains: search, mode: 'insensitive' as const },
                },
                {
                  lastName: { contains: search, mode: 'insensitive' as const },
                },
                {
                  user: {
                    email: { contains: search, mode: 'insensitive' as const },
                  },
                },
                {
                  user: {
                    phone: { contains: search, mode: 'insensitive' as const },
                  },
                },
              ],
            }
          : {},
      ].filter((obj) => Object.keys(obj).length > 0),
    };

    const [donors, total] = await Promise.all([
      this.prisma.donor.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              email: true,
              phone: true,
              isActive: true,
              lastLogin: true,
            },
          },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      this.prisma.donor.count({ where }),
    ]);

    return {
      donors,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getPendingApprovals(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [donors, total] = await Promise.all([
      this.prisma.donor.findMany({
        where: { status: DonorStatus.PENDING },
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              phone: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.donor.count({ where: { status: DonorStatus.PENDING } }),
    ]);

    return {
      donors,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getAvailableDonorsByBloodGroup(bloodGroup: string) {
    const donors = await this.prisma.donor.findMany({
      where: {
        bloodGroup: bloodGroup as BloodGroup,
        status: DonorStatus.APPROVED,
        isAvailable: true,
        user: {
          isActive: true,
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        bloodGroup: true,
        district: true,
        totalDonations: true,
        nextEligibleDate: true,
        profilePhoto: true,
        user: {
          select: {
            phone: true,
          },
        },
      },
      orderBy: { totalDonations: 'desc' },
    });

    return { bloodGroup, donors, count: donors.length };
  }

  async createDonorManually(dto: CreateDonorDto) {
    // Check if user exists or create new user
    let user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email }, { phone: dto.phone }],
      },
    });

    if (!user) {
      // Create new user if doesn't exist
      const hashedPassword = require('bcryptjs').hashSync(
        Math.random().toString(36).substring(7),
        10,
      );

      user = await this.prisma.user.create({
        data: {
          email: dto.email || null,
          phone: dto.phone,
          password: hashedPassword,
          role: 'DONOR',
        },
      });
    } else if (user.role !== 'DONOR') {
      throw new BadRequestException('User already exists with different role');
    }

    // Check if donor profile already exists
    const existingDonor = await this.prisma.donor.findUnique({
      where: { userId: user.id },
    });

    if (existingDonor) {
      throw new ConflictException('Donor profile already exists for this user');
    }

    // Create donor profile
    const donor = await this.prisma.donor.create({
      data: {
        userId: user.id,
        firstName: dto.firstName,
        lastName: dto.lastName,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender,
        address: dto.address,
        division: dto.division,
        district: dto.district,
        upazila: dto.upazila,
        bloodGroup: dto.bloodGroup,
        weight: dto.weight,
        emergencyContactName: dto.emergencyContactName,
        emergencyContactPhone: dto.emergencyContactPhone,
        isSmoker: dto.isSmoker || false,
        hasHepatitisB: dto.hasHepatitisB || false,
        hasHepatitisC: dto.hasHepatitisC || false,
        hasHIV: dto.hasHIV || false,
        hasDiabetes: dto.hasDiabetes || false,
        hasHeartDisease: dto.hasHeartDisease || false,
        hasMalariaRecent: dto.hasMalariaRecent || false,
        status: 'APPROVED', // Admin-created donors are auto-approved
      },
      include: {
        user: {
          select: {
            email: true,
            phone: true,
          },
        },
      },
    });

    return {
      message: 'Donor profile created successfully',
      donor,
    };
  }

  async approveDonor(donorId: string) {
    const donor = await this.prisma.donor.findUnique({
      where: { id: donorId },
    });

    if (!donor) {
      throw new NotFoundException('Donor not found');
    }

    if (donor.status !== DonorStatus.PENDING) {
      throw new BadRequestException('Only pending donors can be approved');
    }

    const updatedDonor = await this.prisma.donor.update({
      where: { id: donorId },
      data: {
        status: DonorStatus.APPROVED,
        nextEligibleDate: new Date(), // Can donate immediately
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    // TODO: Send notification to donor

    return {
      message: 'Donor approved successfully',
      donor: updatedDonor,
    };
  }

  async rejectDonor(donorId: string, reason: string) {
    const donor = await this.prisma.donor.findUnique({
      where: { id: donorId },
    });

    if (!donor) {
      throw new NotFoundException('Donor not found');
    }

    if (donor.status !== DonorStatus.PENDING) {
      throw new BadRequestException('Only pending donors can be rejected');
    }

    const updatedDonor = await this.prisma.donor.update({
      where: { id: donorId },
      data: {
        status: DonorStatus.REJECTED,
        rejectionReason: reason,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    // TODO: Send notification to donor

    return {
      message: 'Donor rejected',
      donor: updatedDonor,
    };
  }

  async updateDonorMedicalInfo(
    donorId: string,
    dto: UpdateDonorMedicalInfoDto,
  ) {
    const donor = await this.prisma.donor.findUnique({
      where: { id: donorId },
    });

    if (!donor) {
      throw new NotFoundException('Donor not found');
    }

    const updatedDonor = await this.prisma.donor.update({
      where: { id: donorId },
      data: {
        weight: dto.weight !== undefined ? dto.weight : donor.weight,
        hemoglobin: dto.hemoglobin !== undefined ? dto.hemoglobin : donor.hemoglobin,
        bloodPressure:
          dto.bloodPressure !== undefined ? dto.bloodPressure : donor.bloodPressure,
        isSmoker: dto.isSmoker !== undefined ? dto.isSmoker : donor.isSmoker,
        hasHepatitisB:
          dto.hasHepatitisB !== undefined ? dto.hasHepatitisB : donor.hasHepatitisB,
        hasHepatitisC:
          dto.hasHepatitisC !== undefined ? dto.hasHepatitisC : donor.hasHepatitisC,
        hasHIV: dto.hasHIV !== undefined ? dto.hasHIV : donor.hasHIV,
        hasDiabetes: dto.hasDiabetes !== undefined ? dto.hasDiabetes : donor.hasDiabetes,
        hasHeartDisease:
          dto.hasHeartDisease !== undefined ? dto.hasHeartDisease : donor.hasHeartDisease,
        hasMalariaRecent:
          dto.hasMalariaRecent !== undefined ? dto.hasMalariaRecent : donor.hasMalariaRecent,
      },
    });

    return {
      message: 'Medical information updated successfully',
      donor: updatedDonor,
    };
  }

  async getDonorStatistics() {
    const [
      totalDonors,
      approvedDonors,
      pendingDonors,
      availableDonors,
      rejectedDonors,
      activeDonorsToday,
    ] = await Promise.all([
      this.prisma.donor.count(),
      this.prisma.donor.count({ where: { status: DonorStatus.APPROVED } }),
      this.prisma.donor.count({ where: { status: DonorStatus.PENDING } }),
      this.prisma.donor.count({
        where: { status: DonorStatus.APPROVED, isAvailable: true },
      }),
      this.prisma.donor.count({ where: { status: DonorStatus.REJECTED } }),
      this.prisma.donationHistory.count({
        where: {
          donationDate: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
          status: 'APPROVED',
        },
      }),
    ]);

    const bloodGroupStats = await this.prisma.donor.groupBy({
      by: ['bloodGroup'],
      where: { status: DonorStatus.APPROVED },
      _count: {
        id: true,
      },
    });

    const districtStats = await this.prisma.donor.groupBy({
      by: ['district'],
      where: { status: DonorStatus.APPROVED },
      _count: {
        id: true,
      },
    });

    return {
      totalDonors,
      approvedDonors,
      pendingDonors,
      availableDonors,
      rejectedDonors,
      activeDonorsToday,
      bloodGroupStats: bloodGroupStats.map((stat) => ({
        bloodGroup: stat.bloodGroup,
        count: stat._count.id,
      })),
      districtStats: districtStats.map((stat) => ({
        district: stat.district,
        count: stat._count.id,
      })),
    };
  }

  async updateDonorBadgeAfterDonation(donorId: string) {
    const donor = await this.prisma.donor.findUnique({
      where: { id: donorId },
    });

    if (!donor) {
      throw new NotFoundException('Donor not found');
    }

    const badge = this.badgeService.calculateBadge(donor.totalDonations);

    if (badge !== donor.donationBadge) {
      await this.prisma.donor.update({
        where: { id: donorId },
        data: { donationBadge: badge },
      });
    }

    return badge;
  }

  async calculateNextEligibleDate(donorId: string, lastDonationDate: Date) {
    const nextEligible = new Date(lastDonationDate);
    nextEligible.setDate(nextEligible.getDate() + 90);

    await this.prisma.donor.update({
      where: { id: donorId },
      data: { nextEligibleDate: nextEligible },
    });

    return nextEligible;
  }

  async incrementDonationCount(donorId: string) {
    const donor = await this.prisma.donor.findUnique({
      where: { id: donorId },
    });

    if (!donor) {
      throw new NotFoundException('Donor not found');
    }

    const updated = await this.prisma.donor.update({
      where: { id: donorId },
      data: {
        totalDonations: donor.totalDonations + 1,
        lastDonationDate: new Date(),
      },
    });

    await this.updateDonorBadgeAfterDonation(donorId);

    return updated;
  }
}