// apps/api/src/modules/donation/services/donation-edit.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { UpdateDonationHistoryDto } from '../dto/donation.dto';
import { DonationHistoryStatus } from '@prisma/client';

@Injectable()
export class DonationEditService {
  constructor(private readonly prisma: PrismaService) {}

  async editDonationHistory(
    donationId: string,
    userId: string,
    dto: UpdateDonationHistoryDto,
  ) {
    const donation = await this.prisma.donationHistory.findUnique({
      where: { id: donationId },
      include: { donor: true },
    });

    if (!donation) {
      throw new NotFoundException('Donation history not found');
    }

    // Check if user is the donor
    if (donation.donor.userId !== userId) {
      throw new ForbiddenException(
        'You can only edit your own donation history',
      );
    }

    // Check if donation is approved
    if (donation.status !== DonationHistoryStatus.APPROVED) {
      throw new BadRequestException(
        'Can only edit approved donation history',
      );
    }

    // Check if within 30-minute edit window
    if (
      !donation.editableUntil ||
      new Date() > donation.editableUntil
    ) {
      throw new BadRequestException(
        'Edit window has expired. Changes cannot be made 30 minutes after approval.',
      );
    }

    // Update donation
    const updatedDonation = await this.prisma.donationHistory.update({
      where: { id: donationId },
      data: {
        patientName: dto.patientName || donation.patientName,
        hospital: dto.hospital || donation.hospital,
        disease: dto.disease || donation.disease,
        reason: dto.reason || donation.reason,
        contactPersonName: dto.contactPersonName || donation.contactPersonName,
        contactPersonPhone: dto.contactPersonPhone || donation.contactPersonPhone,
        hemoglobin: dto.hemoglobin !== undefined ? dto.hemoglobin : donation.hemoglobin,
        bloodPressure: dto.bloodPressure || donation.bloodPressure,
        temperature: dto.temperature !== undefined ? dto.temperature : donation.temperature,
        notes: dto.notes || donation.notes,
        donationPhotos: dto.donationPhotos || donation.donationPhotos,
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

    const timeRemaining = Math.round(
      (donation.editableUntil.getTime() - new Date().getTime()) / 1000 / 60,
    );

    return {
      message: 'Donation history updated successfully',
      donation: updatedDonation,
      editTimeRemaining: `${timeRemaining} minutes`,
    };
  }

  async canEditDonation(donationId: string, userId: string): Promise<boolean> {
    const donation = await this.prisma.donationHistory.findUnique({
      where: { id: donationId },
      include: { donor: true },
    });

    if (!donation) {
      return false;
    }

    // Check ownership
    if (donation.donor.userId !== userId) {
      return false;
    }

    // Check status
    if (donation.status !== DonationHistoryStatus.APPROVED) {
      return false;
    }

    // Check edit window
    if (
      !donation.editableUntil ||
      new Date() > donation.editableUntil
    ) {
      return false;
    }

    return true;
  }

  async getEditTimeRemaining(donationId: string): Promise<number | null> {
    const donation = await this.prisma.donationHistory.findUnique({
      where: { id: donationId },
    });

    if (!donation || !donation.editableUntil) {
      return null;
    }

    const remaining = donation.editableUntil.getTime() - new Date().getTime();
    return remaining > 0 ? Math.round(remaining / 1000 / 60) : null;
  }
}