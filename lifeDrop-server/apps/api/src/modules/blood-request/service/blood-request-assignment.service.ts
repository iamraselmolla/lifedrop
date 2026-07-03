// apps/api/src/modules/blood-request/services/blood-request-assignment.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DonorEligibilityService } from '@/modules/donor/services/donor-eligibility.service';
import { DonorService } from '@/modules/donor/donor.service';
import { BloodRequestService } from '../blood-request.service';
import {
  AcceptBloodRequestDto,
  CompleteAssignmentDto,
} from '../dto/blood-request.dto';
import { BloodRequestStatus } from '@prisma/client';

@Injectable()
export class BloodRequestAssignmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eligibilityService: DonorEligibilityService,
    private readonly donorService: DonorService,
    private readonly bloodRequestService: BloodRequestService,
  ) {}

  async assignDonorToRequest(
    requestId: string,
    userId: string,
    dto: AcceptBloodRequestDto,
  ) {
    // Get donor profile
    const donor = await this.prisma.donor.findUnique({
      where: { userId },
      include: {
        bloodRequestAssignments: {
          where: { donatedAt: null },
        },
      },
    });

    if (!donor) {
      throw new NotFoundException('Donor profile not found');
    }

    // Check eligibility
    const eligibility = await this.eligibilityService.checkDonorEligibility(userId);

    if (!eligibility.isEligible) {
      throw new BadRequestException(
        `Not eligible: ${eligibility.reason}`,
      );
    }

    // Check if donor already has active assignment
    if (donor.bloodRequestAssignments.length > 0) {
      throw new ConflictException(
        'You already have an active blood request assignment',
      );
    }

    const bloodRequest = await this.prisma.bloodRequest.findUnique({
      where: { id: requestId },
      include: {
        assignments: {
          select: { id: true, donorId: true, donatedAt: true },
        },
      },
    });

    if (!bloodRequest) {
      throw new NotFoundException('Blood request not found');
    }

    // Check if request is still accepting assignments
    const activeAssignments = bloodRequest.assignments.filter(
      (a) => a.donatedAt === null,
    );

    if (activeAssignments.length >= bloodRequest.requiredBags) {
      throw new BadRequestException(
        'All required donors for this request have already been assigned',
      );
    }

    // Check blood group compatibility
    if (bloodRequest.bloodGroup !== donor.bloodGroup) {
      throw new BadRequestException(
        `Blood group mismatch: request is for ${bloodRequest.bloodGroup}`,
      );
    }

    // Create assignment
    const assignment = await this.prisma.bloodRequestAssignment.create({
      data: {
        bloodRequestId: requestId,
        donorId: donor.id,
      },
      include: {
        bloodRequest: true,
        donor: {
          select: {
            firstName: true,
            lastName: true,
            bloodGroup: true,
          },
        },
      },
    });

    // Update request status if all donors assigned
    const allAssignments = [
      ...activeAssignments,
      { id: assignment.id, donorId: assignment.donorId, donatedAt: null },
    ];

    if (allAssignments.length >= bloodRequest.requiredBags) {
      await this.bloodRequestService.updateRequestStatus(
        requestId,
        BloodRequestStatus.ASSIGNED,
      );
    }

    // TODO: Send notification to other assigned donors

    return {
      message: 'Request accepted successfully',
      assignment,
      assignmentsStatus: {
        assigned: allAssignments.length,
        required: bloodRequest.requiredBags,
        fulfilled: allAssignments.length >= bloodRequest.requiredBags,
      },
    };
  }

  async adminAssignDonor(requestId: string, donorId: string) {
    const [bloodRequest, donor] = await Promise.all([
      this.prisma.bloodRequest.findUnique({
        where: { id: requestId },
        include: {
          assignments: {
            where: { donatedAt: null },
          },
        },
      }),
      this.prisma.donor.findUnique({
        where: { id: donorId },
        include: {
          bloodRequestAssignments: {
            where: { donatedAt: null },
          },
        },
      }),
    ]);

    if (!bloodRequest) {
      throw new NotFoundException('Blood request not found');
    }

    if (!donor) {
      throw new NotFoundException('Donor not found');
    }

    // Check blood group match
    if (bloodRequest.bloodGroup !== donor.bloodGroup) {
      throw new BadRequestException(
        `Blood group mismatch: donor is ${donor.bloodGroup}, request is for ${bloodRequest.bloodGroup}`,
      );
    }

    // Check if donor already assigned to this request
    const existingAssignment = await this.prisma.bloodRequestAssignment.findUnique({
      where: {
        bloodRequestId_donorId: {
          bloodRequestId: requestId,
          donorId,
        },
      },
    });

    if (existingAssignment) {
      throw new ConflictException(
        'Donor is already assigned to this request',
      );
    }

    // Check active assignments limit
    if (donor.bloodRequestAssignments.length > 0) {
      throw new ConflictException(
        'Donor already has an active assignment',
      );
    }

    // Check if all slots filled
    if (bloodRequest.assignments.length >= bloodRequest.requiredBags) {
      throw new BadRequestException(
        'All required donors for this request have already been assigned',
      );
    }

    // Create assignment
    const assignment = await this.prisma.bloodRequestAssignment.create({
      data: {
        bloodRequestId: requestId,
        donorId,
      },
      include: {
        donor: {
          select: {
            firstName: true,
            lastName: true,
            bloodGroup: true,
          },
        },
      },
    });

    // Update request status if all donors assigned
    const allAssignments = [
      ...bloodRequest.assignments,
      { id: assignment.id, donorId: assignment.donorId, donatedAt: null },
    ];

    if (allAssignments.length >= bloodRequest.requiredBags) {
      await this.bloodRequestService.updateRequestStatus(
        requestId,
        BloodRequestStatus.ASSIGNED,
      );
    }

    return {
      message: 'Donor assigned successfully',
      assignment,
    };
  }

  async completeAssignment(
    assignmentId: string,
    userId: string,
    dto: CompleteAssignmentDto,
  ) {
    const assignment = await this.prisma.bloodRequestAssignment.findUnique({
      where: { id: assignmentId },
      include: {
        donor: true,
        bloodRequest: true,
      },
    });

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    // Verify user is the assigned donor
    if (assignment.donor.userId !== userId) {
      throw new BadRequestException(
        'Only the assigned donor can complete this assignment',
      );
    }

    // Update assignment
    const updatedAssignment = await this.prisma.bloodRequestAssignment.update({
      where: { id: assignmentId },
      data: { donatedAt: new Date() },
    });

    // Update donor stats
    await this.donorService.incrementDonationCount(assignment.donorId);

    // Check if all assignments completed
    const allAssignments = await this.prisma.bloodRequestAssignment.findMany({
      where: { bloodRequestId: assignment.bloodRequestId },
    });

    const allCompleted = allAssignments.every((a) => a.donatedAt !== null);

    if (allCompleted) {
      await this.bloodRequestService.updateRequestStatus(
        assignment.bloodRequestId,
        BloodRequestStatus.COMPLETED,
      );
    }

    return {
      message: 'Donation completed successfully',
      assignment: updatedAssignment,
      allFulfilled: allCompleted,
    };
  }

  async reassignDonor(
    requestId: string,
    assignmentId: string,
    newDonorId: string,
  ) {
    const [assignment, newDonor] = await Promise.all([
      this.prisma.bloodRequestAssignment.findUnique({
        where: { id: assignmentId },
      }),
      this.prisma.donor.findUnique({
        where: { id: newDonorId },
        include: {
          bloodRequestAssignments: {
            where: { donatedAt: null },
          },
        },
      }),
    ]);

    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    if (!newDonor) {
      throw new NotFoundException('New donor not found');
    }

    if (assignment.donatedAt !== null) {
      throw new BadRequestException(
        'Cannot reassign already completed donations',
      );
    }

    // Check if new donor has active assignments
    if (newDonor.bloodRequestAssignments.length > 0) {
      throw new ConflictException('New donor already has an active assignment');
    }

    // Check eligibility
    const eligibility = await this.eligibilityService.checkDonorEligibility(
      newDonor.userId,
    );

    if (!eligibility.isEligible) {
      throw new BadRequestException(
        `New donor not eligible: ${eligibility.reason}`,
      );
    }

    // Delete old assignment and create new one
    await this.prisma.bloodRequestAssignment.delete({
      where: { id: assignmentId },
    });

    const newAssignment = await this.prisma.bloodRequestAssignment.create({
      data: {
        bloodRequestId: requestId,
        donorId: newDonorId,
      },
      include: {
        donor: {
          select: {
            firstName: true,
            lastName: true,
            bloodGroup: true,
          },
        },
      },
    });

    return {
      message: 'Donor reassigned successfully',
      assignment: newAssignment,
    };
  }
}