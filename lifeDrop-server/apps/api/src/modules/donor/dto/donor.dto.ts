// apps/api/src/modules/donor/dto/donor.dto.ts

import {
  IsString,
  IsEmail,
  IsPhoneNumber,
  IsDateString,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsOptional,
  MinLength,
  MaxLength,
  Min,
  IsIn,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Gender, BloodGroup, DonorStatus } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateDonorDto {
  @ApiProperty({ example: 'rasel@email.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: '+8801712345678' })
  @IsNotEmpty()
  @IsPhoneNumber('BD')
  phone: string;

  @ApiProperty({ example: 'Rasel' })
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  firstName: string;

  @ApiProperty({ example: 'Ahmed' })
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  lastName: string;

  @ApiProperty({ example: '1998-05-15' })
  @IsNotEmpty()
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({ enum: Gender })
  @IsNotEmpty()
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: 'Street Address' })
  @IsNotEmpty()
  @IsString()
  address: string;

  @ApiProperty({ example: 'Khulna' })
  @IsNotEmpty()
  @IsString()
  division: string;

  @ApiProperty({ example: 'Khulna' })
  @IsNotEmpty()
  @IsString()
  district: string;

  @ApiProperty({ example: 'Khulna Sadar' })
  @IsNotEmpty()
  @IsString()
  upazila: string;

  @ApiProperty({ enum: BloodGroup })
  @IsNotEmpty()
  @IsEnum(BloodGroup)
  bloodGroup: BloodGroup;

  @ApiProperty({ example: 72 })
  @IsNotEmpty()
  @IsNumber()
  @Min(45)
  weight: number;

  @ApiProperty({ example: 'John Doe' })
  @IsNotEmpty()
  @IsString()
  emergencyContactName: string;

  @ApiProperty({ example: '+8801700000000' })
  @IsNotEmpty()
  @IsPhoneNumber('BD')
  emergencyContactPhone: string;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  isSmoker?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  hasHepatitisB?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  hasHepatitisC?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  hasHIV?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  hasDiabetes?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  hasHeartDisease?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  hasMalariaRecent?: boolean;
}

export class UpdateDonorProfileDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  emergencyContactName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsPhoneNumber('BD')
  emergencyContactPhone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  profilePhoto?: string;
}

export class UpdateDonorMedicalInfoDto {
  @ApiProperty({ example: 72, required: false })
  @IsOptional()
  @IsNumber()
  @Min(45)
  weight?: number;

  @ApiProperty({ example: 14.2, required: false })
  @IsOptional()
  @IsNumber()
  hemoglobin?: number;

  @ApiProperty({ example: '120/80', required: false })
  @IsOptional()
  @IsString()
  bloodPressure?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isSmoker?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  hasHepatitisB?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  hasHepatitisC?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  hasHIV?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  hasDiabetes?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  hasHeartDisease?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  hasMalariaRecent?: boolean;
}

export class ApproveDonorDto {
  // Empty DTO but can be extended later for approval notes
}

export class RejectDonorDto {
  @ApiProperty({ example: 'Medical conditions not suitable' })
  @IsNotEmpty()
  @IsString()
  reason: string;
}

export class ToggleDonorAvailabilityDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isAvailable: boolean;
}

export class DonorListQueryDto {
  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1;

  @ApiProperty({ example: 20, required: false })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  limit?: number = 20;

  @ApiProperty({ enum: BloodGroup, required: false })
  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @ApiProperty({ enum: DonorStatus, required: false })
  @IsOptional()
  @IsEnum(DonorStatus)
  status?: DonorStatus;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isAvailable?: boolean;

  @ApiProperty({ example: 'Khulna', required: false })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiProperty({ example: 'rasel', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ example: 'createdAt', required: false })
  @IsOptional()
  @IsIn(['createdAt', 'updatedAt', 'totalDonations'])
  sortBy?: string = 'createdAt';

  @ApiProperty({ example: 'desc', required: false })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: string = 'desc';
}