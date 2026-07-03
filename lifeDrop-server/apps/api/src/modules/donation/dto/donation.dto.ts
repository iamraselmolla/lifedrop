// apps/api/src/modules/donation/dto/donation.dto.ts

import {
  IsString,
  IsPhoneNumber,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsNotEmpty,
  IsArray,
  Min,
  Max,
  IsIn,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BloodGroup, DonationHistoryStatus } from '@prisma/client';
import { Type } from 'class-transformer';

export class SubmitDonationHistoryDto {
  @ApiProperty({ example: 'Rasel Ahmed' })
  @IsNotEmpty()
  @IsString()
  patientName: string;

  @ApiProperty({ example: 'Khulna Medical College Hospital' })
  @IsNotEmpty()
  @IsString()
  hospital: string;

  @ApiProperty({ enum: BloodGroup })
  @IsNotEmpty()
  @IsEnum(BloodGroup)
  bloodGroup: BloodGroup;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(5)
  units: number;

  @ApiProperty({ example: '2024-01-20' })
  @IsNotEmpty()
  @IsDateString()
  donationDate: string;

  @ApiProperty({ example: 'Emergency surgery' })
  @IsOptional()
  @IsString()
  disease?: string;

  @ApiProperty({ example: 'Post-operative', required: false })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({ example: 'John Doe' })
  @IsNotEmpty()
  @IsString()
  contactPersonName: string;

  @ApiProperty({ example: '+8801712345678' })
  @IsNotEmpty()
  @IsPhoneNumber('BD')
  contactPersonPhone: string;

  @ApiProperty({ example: 14.2, required: false })
  @IsOptional()
  @IsNumber()
  @Min(8)
  @Max(20)
  hemoglobin?: number;

  @ApiProperty({ example: '120/80', required: false })
  @IsOptional()
  @IsString()
  bloodPressure?: string;

  @ApiProperty({ example: 98.6, required: false })
  @IsOptional()
  @IsNumber()
  @Min(35)
  @Max(42)
  temperature?: number;

  @ApiProperty({ example: ['https://...'], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  donationPhotos?: string[];

  @ApiProperty({ example: 'Donation successful', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateDonationHistoryDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  donorId: string;

  @ApiProperty({ example: 'Rasel Ahmed' })
  @IsNotEmpty()
  @IsString()
  patientName: string;

  @ApiProperty({ example: 'Khulna Medical College Hospital' })
  @IsNotEmpty()
  @IsString()
  hospital: string;

  @ApiProperty({ enum: BloodGroup })
  @IsNotEmpty()
  @IsEnum(BloodGroup)
  bloodGroup: BloodGroup;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(5)
  units: number;

  @ApiProperty({ example: '2024-01-20' })
  @IsNotEmpty()
  @IsDateString()
  donationDate: string;

  @ApiProperty({ example: 'Emergency surgery' })
  @IsOptional()
  @IsString()
  disease?: string;

  @ApiProperty({ example: 'Post-operative', required: false })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({ example: 'John Doe' })
  @IsNotEmpty()
  @IsString()
  contactPersonName: string;

  @ApiProperty({ example: '+8801712345678' })
  @IsNotEmpty()
  @IsPhoneNumber('BD')
  contactPersonPhone: string;

  @ApiProperty({ example: 14.2, required: false })
  @IsOptional()
  @IsNumber()
  hemoglobin?: number;

  @ApiProperty({ example: '120/80', required: false })
  @IsOptional()
  @IsString()
  bloodPressure?: string;

  @ApiProperty({ example: 98.6, required: false })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiProperty({ example: ['https://...'], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  donationPhotos?: string[];

  @ApiProperty({ example: 'Donation successful', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateDonationHistoryDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  patientName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  hospital?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  disease?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  contactPersonName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsPhoneNumber('BD')
  contactPersonPhone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  hemoglobin?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  bloodPressure?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  donationPhotos?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ApproveDonationDto {
  // Can add approval notes if needed
  @ApiProperty({ example: 'Approved', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class RejectDonationDto {
  @ApiProperty({ example: 'Hemoglobin level too low' })
  @IsNotEmpty()
  @IsString()
  reason: string;
}

export class DonationListQueryDto {
  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @ApiProperty({ example: 20, required: false })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiProperty({ enum: DonationHistoryStatus, required: false })
  @IsOptional()
  @IsEnum(DonationHistoryStatus)
  status?: DonationHistoryStatus;

  @ApiProperty({ enum: BloodGroup, required: false })
  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  donorId?: string;

  @ApiProperty({ example: 'rasel', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ example: 'createdAt', required: false })
  @IsOptional()
  @IsIn(['createdAt', 'donationDate', 'approvedAt'])
  sortBy?: string = 'createdAt';

  @ApiProperty({ example: 'desc', required: false })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: string = 'desc';
}