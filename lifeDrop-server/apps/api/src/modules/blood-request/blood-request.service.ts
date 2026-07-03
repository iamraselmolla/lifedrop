// apps/api/src/modules/blood-request/blood-request.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import {
  CreateBloodRequestDto,
  UpdateBloodRequestDto,
  BloodRequestListQueryDto,
} from './dto/blood-request.dto';
import { BloodRequestStatus, BloodRequestPriority } from '@prisma/client';

@Injectable()
export class BloodRequestService {
  constructor(private readonly prisma: PrismaService) {}

  async createBloodRequest(dto: CreateBloodRequestDto) {
    const bloodRequest = await this.prisma.bloodRequest.create({
      data: {
        patientName: dto.patientName,
        patientAge: dto.patientAge,
        bloodGroup: dto.bloodGroup,
        requiredBags: dto.requiredBags,
        hospital: dto.hospital,
        address: dto.address,
        district: dto.district,
        disease: dto.disease,
        reason: dto.reason || '',
        contactPersonName: dto.contactPersonName,
        contactPersonPhone: dto.contactPersonPhone,
        priority: dto.priority || BloodRequestPriority.NORMAL,
        status: BloodRequestStatus.OPEN,
        requiredByDate: new Date(dto.requiredByDate),
        prescription: dto.prescription || null,
      },
    });

    // TODO: Send notification to all eligible donors
    // TODO: Create activity log

    return {
      message: 'Blood request created successfully',
      request: bloodRequest,
    };
  }

  async getBloodRequestById(requestId: string) {
    const request = await this.prisma.bloodRequest.findUnique({
      where: { id: requestId },
      include: {
        assignments: {
          include: {
            donor: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                bloodGroup: true,
                profilePhoto: true,
                user: {
                  select: {
                    phone: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException('Blood request not found');
    }

    return { request };
  }

  async updateBloodRequest(requestId: string, dto: UpdateBloodRequestDto) {
    const request = await this.prisma.bloodRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Blood request not found');
    }

    if (request.status === BloodRequestStatus.COMPLETED) {
      throw new BadRequestException('Cannot update completed request');
    }

    const updatedRequest = await this.prisma.bloodRequest.update({
      where: { id: requestId },
      data: {
        priority: dto.priority || request.priority,
        requiredByDate: dto.requiredByDate
          ? new Date(dto.requiredByDate)
          : request.requiredByDate,
        reason: dto.reason || request.reason,
        hospital: dto.hospital || request.hospital,
        address: dto.address || request.address,
      },
      include: {
        assignments: {
          include: {
            donor: {
              select: {
                firstName: true,
                lastName: true,
                bloodGroup: true,
              },
            },
          },
        },
      },
    });

    return {
      message: 'Blood request updated successfully',
      request: updatedRequest,
    };
  }

  async listBloodRequests(query: BloodRequestListQueryDto) {
    const {
      page = 1,
      limit = 20,
      bloodGroup,
      priority,
      status,
      district,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    const where = {
      AND: [
        bloodGroup ? { bloodGroup } : {},
        priority ? { priority } : {},
        status ? { status } : {},
        district ? { district } : {},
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
                  disease: { contains: search, mode: 'insensitive' as const },
                },
              ],
            }
          : {},
      ].filter((obj) => Object.keys(obj).length > 0),
    };

    const [requests, total] = await Promise.all([
      this.prisma.bloodRequest.findMany({
        where,
        skip,
        take: limit,
        include: {
          assignments: {
            select: {
              id: true,
              donorId: true,
            },
          },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      this.prisma.bloodRequest.count({ where }),
    ]);

    return {
      requests,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getActiveRequests(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [requests, total] = await Promise.all([
      this.prisma.bloodRequest.findMany({
        where: {
          status: { in: [BloodRequestStatus.OPEN, BloodRequestStatus.ASSIGNED] },
        },
        skip,
        take: limit,
        include: {
          assignments: {
            select: {
              id: true,
              donorId: true,
              donor: {
                select: {
                  firstName: true,
                  lastName: true,
                  bloodGroup: true,
                },
              },
            },
          },
        },
        orderBy: { priority: 'desc' },
      }),
      this.prisma.bloodRequest.count({
        where: {
          status: { in: [BloodRequestStatus.OPEN, BloodRequestStatus.ASSIGNED] },
        },
      }),
    ]);

    return {
      requests,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getUrgentRequests(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [requests, total] = await Promise.all([
      this.prisma.bloodRequest.findMany({
        where: {
          priority: {
            in: [BloodRequestPriority.URGENT, BloodRequestPriority.EMERGENCY],
          },
          status: { in: [BloodRequestStatus.OPEN, BloodRequestStatus.ASSIGNED] },
        },
        skip,
        take: limit,
        include: {
          assignments: {
            select: {
              id: true,
              donorId: true,
              donor: {
                select: {
                  firstName: true,
                  lastName: true,
                  profilePhoto: true,
                },
              },
            },
          },
        },
        orderBy: { priority: 'desc' },
      }),
      this.prisma.bloodRequest.count({
        where: {
          priority: {
            in: [BloodRequestPriority.URGENT, BloodRequestPriority.EMERGENCY],
          },
          status: { in: [BloodRequestStatus.OPEN, BloodRequestStatus.ASSIGNED] },
        },
      }),
    ]);

    return {
      requests,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getNearbyRequests(userId: string, radiusKm: number) {
    // Get user's donor profile to get district
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
      select: { district: true },
    });

    if (!donor) {
      throw new NotFoundException('Donor profile not found');
    }

    // For now, fetch requests from same district
    // TODO: Implement actual geolocation-based search
    const requests = await this.prisma.bloodRequest.findMany({
      where: {
        district: donor.district,
        status: { in: [BloodRequestStatus.OPEN, BloodRequestStatus.ASSIGNED] },
      },
      include: {
        assignments: {
          select: {
            id: true,
            donorId: true,
          },
        },
      },
      orderBy: { priority: 'desc',},
      take: 50,
    });

    return {
      district: donor.district,
      requests,
      count: requests.length,
    };
  }

  async cancelBloodRequest(requestId: string) {
    const request = await this.prisma.bloodRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Blood request not found');
    }

    if (request.status === BloodRequestStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel completed request');
    }

    const updatedRequest = await this.prisma.bloodRequest.update({
      where: { id: requestId },
      data: { status: BloodRequestStatus.CANCELLED },
    });

    // TODO: Notify all assigned donors

    return {
      message: 'Blood request cancelled',
      request: updatedRequest,
    };
  }

  async getStatistics() {
    const [
      totalRequests,
      openRequests,
      assignedRequests,
      completedRequests,
      emergencyRequests,
      urgentRequests,
    ] = await Promise.all([
      this.prisma.bloodRequest.count(),
      this.prisma.bloodRequest.count({
        where: { status: BloodRequestStatus.OPEN },
      }),
      this.prisma.bloodRequest.count({
        where: { status: BloodRequestStatus.ASSIGNED },
      }),
      this.prisma.bloodRequest.count({
        where: { status: BloodRequestStatus.COMPLETED },
      }),
      this.prisma.bloodRequest.count({
        where: { priority: BloodRequestPriority.EMERGENCY },
      }),
      this.prisma.bloodRequest.count({
        where: { priority: BloodRequestPriority.URGENT },
      }),
    ]);

    const bloodGroupStats = await this.prisma.bloodRequest.groupBy({
      by: ['bloodGroup'],
      where: { status: BloodRequestStatus.OPEN },
      _count: {
        id: true,
      },
    });

    const districtStats = await this.prisma.bloodRequest.groupBy({
      by: ['district'],
      where: { status: { in: [BloodRequestStatus.OPEN, BloodRequestStatus.ASSIGNED] } },
      _count: {
        id: true,
      },
    });

    return {
      totalRequests,
      openRequests,
      assignedRequests,
      completedRequests,
      emergencyRequests,
      urgentRequests,
      bloodGroupStats: bloodGroupStats.map((stat) => ({
        bloodGroup: stat.bloodGroup,
        count: stat._count.id,
      })),
      districtStats: districtStats
        .sort((a, b) => b._count.id - a._count.id)
        .slice(0, 10)
        .map((stat) => ({
          district: stat.district,
          count: stat._count.id,
        })),
    };
  }

  async searchByBloodGroup(bloodGroup: string) {
    const requests = await this.prisma.bloodRequest.findMany({
      where: {
        bloodGroup: bloodGroup.toUpperCase().replace('-', '_') as any,
        status: { in: [BloodRequestStatus.OPEN, BloodRequestStatus.ASSIGNED] },
      },
      include: {
        assignments: {
          select: {
            id: true,
            donorId: true,
          },
        },
      },
      orderBy: { priority: 'desc' },
      take: 50,
    });

    return {
      bloodGroup,
      requests,
      count: requests.length,
    };
  }

  async searchByDistrict(district: string) {
    const requests = await this.prisma.bloodRequest.findMany({
      where: {
        district,
        status: { in: [BloodRequestStatus.OPEN, BloodRequestStatus.ASSIGNED] },
      },
      include: {
        assignments: {
          select: {
            id: true,
            donorId: true,
          },
        },
      },
      orderBy: { priority: 'desc' },
      take: 50,
    });

    return {
      district,
      requests,
      count: requests.length,
    };
  }

  async updateRequestStatus(requestId: string, status: BloodRequestStatus) {
    return this.prisma.bloodRequest.update({
      where: { id: requestId },
      data: { status },
    });
  }
}