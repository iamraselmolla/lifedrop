// apps/api/src/modules/blood-request/dto/blood-request.dto.ts

import {
  IsString,
  IsEmail,
  IsPhoneNumber,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsNotEmpty,
  Min,
  Max,
  IsIn,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BloodGroup, BloodRequestPriority, BloodRequestStatus } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateBloodRequestDto {
  @ApiProperty({ example: 'Rasel Ahmed' })
  @IsNotEmpty()
  @IsString()
  patientName: string;

  @ApiProperty({ example: 35 })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(120)
  patientAge: number;

  @ApiProperty({ enum: BloodGroup })
  @IsNotEmpty()
  @IsEnum(BloodGroup)
  bloodGroup: BloodGroup;

  @ApiProperty({ example: 2 })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(5)
  requiredBags: number;

  @ApiProperty({ example: 'Khulna Medical College Hospital' })
  @IsNotEmpty()
  @IsString()
  hospital: string;

  @ApiProperty({ example: 'Khulna' })
  @IsNotEmpty()
  @IsString()
  district: string;

  @ApiProperty({ example: 'Street Address' })
  @IsNotEmpty()
  @IsString()
  address: string;

  @ApiProperty({ example: 'Emergency surgery after accident' })
  @IsNotEmpty()
  @IsString()
  disease: string;

  @ApiProperty({ example: 'Post-operative complication', required: false })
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

  @ApiProperty({ enum: BloodRequestPriority, example: 'URGENT' })
  @IsOptional()
  @IsEnum(BloodRequestPriority)
  priority?: BloodRequestPriority;

  @ApiProperty({ example: '2024-01-25T15:30:00Z' })
  @IsNotEmpty()
  @IsDateString()
  requiredByDate: string;

  @ApiProperty({ example: 'https://...', required: false })
  @IsOptional()
  @IsString()
  prescription?: string;
}

export class UpdateBloodRequestDto {
  @ApiProperty({ enum: BloodRequestPriority, required: false })
  @IsOptional()
  @IsEnum(BloodRequestPriority)
  priority?: BloodRequestPriority;

  @ApiProperty({ example: '2024-01-25T15:30:00Z', required: false })
  @IsOptional()
  @IsDateString()
  requiredByDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  hospital?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;
}

export class AcceptBloodRequestDto {
  // Can add additional donor notes here
  @ApiProperty({ example: 'I can donate today', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CompleteAssignmentDto {
  // Can add additional details here
  @ApiProperty({ example: 'Donation successful', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class MatchDonorsDto {
  @ApiProperty({ example: 25, required: false })
  @IsOptional()
  @IsNumber()
  radiusKm?: number;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @Type(() => Boolean)
  autoAssign?: boolean;
}

export class ReassignDonorDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  newDonorId: string;
}

export class BloodRequestListQueryDto {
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

  @ApiProperty({ enum: BloodGroup, required: false })
  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @ApiProperty({ enum: BloodRequestPriority, required: false })
  @IsOptional()
  @IsEnum(BloodRequestPriority)
  priority?: BloodRequestPriority;

  @ApiProperty({ enum: BloodRequestStatus, required: false })
  @IsOptional()
  @IsEnum(BloodRequestStatus)
  status?: BloodRequestStatus;

  @ApiProperty({ example: 'Khulna', required: false })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiProperty({ example: 'surgery', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ example: 'createdAt', required: false })
  @IsOptional()
  @IsIn(['createdAt', 'priority', 'requiredByDate'])
  sortBy?: string = 'createdAt';

  @ApiProperty({ example: 'desc', required: false })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: string = 'desc';
}