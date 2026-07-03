// apps/api/src/modules/donation/donation.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DonorService } from '@/modules/donor/donor.service';
import {
  SubmitDonationHistoryDto,
  CreateDonationHistoryDto,
  DonationListQueryDto,
} from './dto/donation.dto';
import { DonationHistoryStatus } from '@prisma/client';

@Injectable()
export class DonationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly donorService: DonorService,
  ) {}

  async submitDonationHistory(userId: string, dto: SubmitDonationHistoryDto) {
    // Get donor
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
    });

    if (!donor) {
      throw new NotFoundException('Donor profile not found');
    }

    // Create donation history
    const donation = await this.prisma.donationHistory.create({
      data: {
        donorId: donor.id,
        submittedById: userId,
        patientName: dto.patientName,
        hospital: dto.hospital,
        bloodGroup: dto.bloodGroup,
        units: dto.units,
        donationDate: new Date(dto.donationDate),
        disease: dto.disease,
        reason: dto.reason,
        contactPersonName: dto.contactPersonName,
        contactPersonPhone: dto.contactPersonPhone,
        hemoglobin: dto.hemoglobin,
        bloodPressure: dto.bloodPressure,
        temperature: dto.temperature,
        donationPhotos: dto.donationPhotos || [],
        notes: dto.notes,
        status: DonationHistoryStatus.PENDING,
      },
      include: {
        donor: {
          select: {
            firstName: true,
            lastName: true,
            bloodGroup: true,
          },
        },
        submittedBy: {
          select: {
            email: true,
            phone: true,
          },
        },
      },
    });

    // TODO: Send notification to admins for approval

    return {
      message: 'Donation history submitted for approval',
      donation,
    };
  }

  async createDonationHistoryManually(
    dto: CreateDonationHistoryDto,
    adminId: string,
  ) {
    // Get donor
    const donor = await this.prisma.donor.findUnique({
      where: { id: dto.donorId },
    });

    if (!donor) {
      throw new NotFoundException('Donor not found');
    }

    // Create and auto-approve donation history
    const donation = await this.prisma.donationHistory.create({
      data: {
        donorId: donor.id,
        submittedById: adminId,
        patientName: dto.patientName,
        hospital: dto.hospital,
        bloodGroup: dto.bloodGroup,
        units: dto.units,
        donationDate: new Date(dto.donationDate),
        disease: dto.disease,
        reason: dto.reason,
        contactPersonName: dto.contactPersonName,
        contactPersonPhone: dto.contactPersonPhone,
        hemoglobin: dto.hemoglobin,
        bloodPressure: dto.bloodPressure,
        temperature: dto.temperature,
        donationPhotos: dto.donationPhotos || [],
        notes: dto.notes,
        status: DonationHistoryStatus.APPROVED,
        approvedAt: new Date(),
        approvedBy: adminId,
        editableUntil: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
      },
      include: {
        donor: {
          select: {
            firstName: true,
            lastName: true,
            bloodGroup: true,
            totalDonations: true,
          },
        },
      },
    });

    // Update donor stats
    await this.donorService.incrementDonationCount(donor.id);

    // Calculate next eligible date
    const nextEligible = new Date(dto.donationDate);
    nextEligible.setDate(nextEligible.getDate() + 90);
    await this.donorService.calculateNextEligibleDate(
      donor.id,
      nextEligible,
    );

    return {
      message: 'Donation history created and approved',
      donation,
    };
  }

  async getDonationById(donationId: string, userId?: string) {
    const donation = await this.prisma.donationHistory.findUnique({
      where: { id: donationId },
      include: {
        donor: {
          include: {
            user: {
              select: {
                email: true,
                phone: true,
              },
            },
          },
        },
        submittedBy: {
          select: {
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!donation) {
      throw new NotFoundException('Donation history not found');
    }

    // Check permissions if userId provided
    if (userId && donation.donor.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to view this donation',
      );
    }

    return { donation };
  }

  async getDonorDonationHistory(userId: string, page: number, limit: number) {
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
    });

    if (!donor) {
      throw new NotFoundException('Donor profile not found');
    }

    const skip = (page - 1) * limit;

    const [donations, total] = await Promise.all([
      this.prisma.donationHistory.findMany({
        where: { donorId: donor.id },
        skip,
        take: limit,
        include: {
          submittedBy: {
            select: {
              email: true,
            },
          },
        },
        orderBy: { donationDate: 'desc' },
      }),
      this.prisma.donationHistory.count({ where: { donorId: donor.id } }),
    ]);

    return {
      donor: {
        id: donor.id,
        name: `${donor.firstName} ${donor.lastName}`,
        bloodGroup: donor.bloodGroup,
      },
      donations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getDonorDonationStatistics(userId: string) {
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
      include: {
        donationHistories: {
          where: { status: DonationHistoryStatus.APPROVED },
        },
      },
    });

    if (!donor) {
      throw new NotFoundException('Donor profile not found');
    }

    const [approved, pending, rejected] = await Promise.all([
      this.prisma.donationHistory.count({
        where: { donorId: donor.id, status: DonationHistoryStatus.APPROVED },
      }),
      this.prisma.donationHistory.count({
        where: { donorId: donor.id, status: DonationHistoryStatus.PENDING },
      }),
      this.prisma.donationHistory.count({
        where: { donorId: donor.id, status: DonationHistoryStatus.REJECTED },
      }),
    ]);

    const totalUnits = donor.donationHistories.reduce(
      (sum, d) => sum + d.units,
      0,
    );

    const lastDonation = donor.donationHistories[0]?.donationDate;

    return {
      donor: {
        id: donor.id,
        name: `${donor.firstName} ${donor.lastName}`,
        bloodGroup: donor.bloodGroup,
        totalDonations: donor.totalDonations,
        donationBadge: donor.donationBadge,
      },
      statistics: {
        approvedDonations: approved,
        pendingDonations: pending,
        rejectedDonations: rejected,
        totalUnitsContributed: totalUnits,
        averageUnitsPerDonation: approved > 0 ? (totalUnits / approved).toFixed(2) : 0,
        lastDonationDate: lastDonation,
        nextEligibleDate: donor.nextEligibleDate,
      },
    };
  }

  async listDonationHistories(query: DonationListQueryDto) {
    const {
      page = 1,
      limit = 20,
      status,
      bloodGroup,
      donorId,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    const where = {
      AND: [
        status ? { status } : {},
        bloodGroup ? { bloodGroup } : {},
        donorId ? { donorId } : {},
        search
          ? {
              OR: [
                {
                  patientName: { contains: search, mode: 'insensitive' as const },
                },
                {
                  hospital: { contains: search, mode: 'insensitive' as const },
                },
                {
                  donor: {
                    firstName: { contains: search, mode: 'insensitive' as const },
                  },
                },
              ],
            }
          : {},
      ].filter((obj) => Object.keys(obj).length > 0),
    };

    const [donations, total] = await Promise.all([
      this.prisma.donationHistory.findMany({
        where,
        skip,
        take: limit,
        include: {
          donor: {
            select: {
              firstName: true,
              lastName: true,
              bloodGroup: true,
            },
          },
          submittedBy: {
            select: {
              email: true,
            },
          },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      this.prisma.donationHistory.count({ where }),
    ]);

    return {
      donations,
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

    const [donations, total] = await Promise.all([
      this.prisma.donationHistory.findMany({
        where: { status: DonationHistoryStatus.PENDING },
        skip,
        take: limit,
        include: {
          donor: {
            select: {
              firstName: true,
              lastName: true,
              bloodGroup: true,
              totalDonations: true,
            },
          },
          submittedBy: {
            select: {
              email: true,
              phone: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.donationHistory.count({
        where: { status: DonationHistoryStatus.PENDING },
      }),
    ]);

    return {
      donations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async deleteDonationHistory(donationId: string, userId: string) {
    const donation = await this.prisma.donationHistory.findUnique({
      where: { id: donationId },
      include: {
        donor: true,
      },
    });

    if (!donation) {
      throw new NotFoundException('Donation history not found');
    }

    // Only allow deletion if not approved
    if (donation.status === DonationHistoryStatus.APPROVED) {
      throw new BadRequestException(
        'Cannot delete approved donation history',
      );
    }

    // Only allow deletion by the donor who submitted it
    if (donation.donor.userId !== userId) {
      throw new ForbiddenException(
        'You can only delete your own donation history',
      );
    }

    await this.prisma.donationHistory.delete({
      where: { id: donationId },
    });

    return { message: 'Donation history deleted' };
  }

  async getStatistics() {
    const [total, approved, pending, rejected] = await Promise.all([
      this.prisma.donationHistory.count(),
      this.prisma.donationHistory.count({
        where: { status: DonationHistoryStatus.APPROVED },
      }),
      this.prisma.donationHistory.count({
        where: { status: DonationHistoryStatus.PENDING },
      }),
      this.prisma.donationHistory.count({
        where: { status: DonationHistoryStatus.REJECTED },
      }),
    ]);

    const totalUnits = await this.prisma.donationHistory.aggregate({
      where: { status: DonationHistoryStatus.APPROVED },
      _sum: { units: true },
    });

    const bloodGroupStats = await this.prisma.donationHistory.groupBy({
      by: ['bloodGroup'],
      where: { status: DonationHistoryStatus.APPROVED },
      _count: { id: true },
      _sum: { units: true },
    });

    const monthlyStats = await this.prisma.donationHistory.groupBy({
      by: ['donationDate'],
      where: { status: DonationHistoryStatus.APPROVED },
      _count: { id: true },
      orderBy: { donationDate: 'desc' },
      take: 12,
    });

    return {
      summary: {
        total,
        approved,
        pending,
        rejected,
        totalUnitsCollected: totalUnits._sum.units || 0,
      },
      bloodGroupStats: bloodGroupStats.map((stat) => ({
        bloodGroup: stat.bloodGroup,
        donations: stat._count.id,
        units: stat._sum.units || 0,
      })),
      monthlyTrend: monthlyStats.map((stat) => ({
        date: stat.donationDate,
        donations: stat._count.id,
      })),
    };
  }

  async searchByBloodGroup(
    bloodGroup: string,
    page: number,
    limit: number,
  ) {
    const skip = (page - 1) * limit;

    const [donations, total] = await Promise.all([
      this.prisma.donationHistory.findMany({
        where: {
          bloodGroup: bloodGroup.toUpperCase().replace('-', '_') as any,
          status: DonationHistoryStatus.APPROVED,
        },
        skip,
        take: limit,
        include: {
          donor: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { donationDate: 'desc' },
      }),
      this.prisma.donationHistory.count({
        where: {
          bloodGroup: bloodGroup.toUpperCase().replace('-', '_') as any,
          status: DonationHistoryStatus.APPROVED,
        },
      }),
    ]);

    return {
      bloodGroup,
      donations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}