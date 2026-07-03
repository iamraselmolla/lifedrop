// apps/api/src/modules/user/user.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import {
  UpdateUserProfileDto,
  UserListQueryDto,
} from './dto/user.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async getUserProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        donor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            dateOfBirth: true,
            gender: true,
            bloodGroup: true,
            weight: true,
            address: true,
            division: true,
            district: true,
            upazila: true,
            status: true,
            isAvailable: true,
            totalDonations: true,
            lastDonationDate: true,
            nextEligibleDate: true,
            profilePhoto: true,
            emergencyContactName: true,
            emergencyContactPhone: true,
            isSmoker: true,
            hasHepatitisB: true,
            hasHepatitisC: true,
            hasHIV: true,
            hasDiabetes: true,
            hasHeartDisease: true,
            hasMalariaRecent: true,
            donationBadge: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        admin: {
          select: {
            id: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { user };
  }

  async updateUserProfile(userId: string, dto: UpdateUserProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Only update email if provided and not already taken
    if (dto.email && dto.email !== user.email) {
      const existingEmail = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (existingEmail) {
        throw new BadRequestException('Email already in use');
      }
    }

    // Update user
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        email: dto.email || user.email,
      },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });

    // Update donor profile if exists
    if (dto.firstName || dto.lastName || dto.profilePhoto) {
      const donor = await this.prisma.donor.findUnique({
        where: { userId },
      });

      if (donor) {
        await this.prisma.donor.update({
          where: { userId },
          data: {
            firstName: dto.firstName || donor.firstName,
            lastName: dto.lastName || donor.lastName,
            profilePhoto: dto.profilePhoto || donor.profilePhoto,
          },
        });
      }
    }

    return {
      message: 'Profile updated successfully',
      user: updatedUser,
    };
  }

  async listUsers(query: UserListQueryDto) {
    const {
      page = 1,
      limit = 20,
      role,
      search,
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    const where = {
      AND: [
        role ? { role } : {},
        isActive !== undefined ? { isActive } : {},
        search
          ? {
              OR: [
                { email: { contains: search, mode: 'insensitive' as const } },
                { phone: { contains: search, mode: 'insensitive' as const } },
                {
                  donor: {
                    OR: [
                      {
                        firstName: {
                          contains: search,
                          mode: 'insensitive' as const,
                        },
                      },
                      {
                        lastName: {
                          contains: search,
                          mode: 'insensitive' as const,
                        },
                      },
                    ],
                  },
                },
              ],
            }
          : {},
      ].filter((obj) => Object.keys(obj).length > 0),
    };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
          donor: {
            select: {
              firstName: true,
              lastName: true,
              bloodGroup: true,
              status: true,
              isAvailable: true,
              totalDonations: true,
            },
          },
          admin: {
            select: {
              id: true,
            },
          },
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        donor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            bloodGroup: true,
            status: true,
            isAvailable: true,
            totalDonations: true,
            lastDonationDate: true,
            nextEligibleDate: true,
            profilePhoto: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { user };
  }

  async toggleUserStatus(userId: string, isActive: boolean) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: {
        id: true,
        email: true,
        phone: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return {
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user: updatedUser,
    };
  }

  async changeUserRole(userId: string, newRole: UserRole) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // If changing to ADMIN, create admin record
    if (newRole === UserRole.ADMIN) {
      const existingAdmin = await this.prisma.admin.findUnique({
        where: { userId },
      });

      if (!existingAdmin) {
        await this.prisma.admin.create({
          data: { userId },
        });
      }
    }

    // If changing from ADMIN, delete admin record
    if (user.role === UserRole.ADMIN && newRole !== UserRole.ADMIN) {
      await this.prisma.admin.deleteMany({
        where: { userId },
      });
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        updatedAt: true,
      },
    });

    return {
      message: 'User role changed successfully',
      user: updatedUser,
    };
  }

  async deleteUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Delete user and all related data (cascading)
    await this.prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'User deleted successfully' };
  }

  async searchUsers(query: string) {
    const users = await this.prisma.user.findMany({
      where: {
        OR: [
          { email: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query, mode: 'insensitive' } },
          {
            donor: {
              OR: [
                {
                  firstName: { contains: query, mode: 'insensitive' },
                },
                {
                  lastName: { contains: query, mode: 'insensitive' },
                },
              ],
            },
          },
        ],
      },
      take: 20,
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        donor: {
          select: {
            firstName: true,
            lastName: true,
            bloodGroup: true,
            status: true,
          },
        },
      },
    });

    return { users, count: users.length };
  }

  async getUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async getUserByPhone(phone: string) {
    return this.prisma.user.findUnique({
      where: { phone },
    });
  }
}