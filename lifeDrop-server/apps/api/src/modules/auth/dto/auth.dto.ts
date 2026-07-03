// apps/api/src/modules/auth/dto/auth.dto.ts

import {
  IsEmail,
  IsPhoneNumber,
  IsString,
  IsDateString,
  IsEnum,
  IsNumber,
  MinLength,
  MaxLength,
  IsOptional,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Gender, BloodGroup } from '@prisma/client';

export class AuthRegisterDto {
  @ApiProperty({ example: 'raselmolla6336@email.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: '+8801944835365' })
  @IsNotEmpty()
  @IsPhoneNumber('BD')
  phone: string;

  @ApiProperty({ example: 'Rasel' })
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  firstName: string;

  @ApiProperty({ example: 'Molla' })
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  lastName: string;

  @ApiProperty({ example: '1997-11-10' })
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

  @ApiProperty({ example: 'Bagerhat' })
  @IsNotEmpty()
  @IsString()
  district: string;

  @ApiProperty({ example: 'Fakirhat' })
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
  weight: number;

  @ApiProperty({ example: 'Feroza Akter' })
  @IsNotEmpty()
  @IsString()
  emergencyContactName: string;

  @ApiProperty({ example: '+8801838417361' })
  @IsNotEmpty()
  @IsPhoneNumber('BD')
  emergencyContactPhone: string;

  @ApiProperty({ example: 'MyPassword123!' })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}

export class AuthLoginDto {
  @ApiProperty({ example: 'rasel@email.com or +8801712345678' })
  @IsNotEmpty()
  @IsString()
  identifier: string;

  @ApiProperty({ example: 'MyPassword123!' })
  @IsNotEmpty()
  @IsString()
  password: string;
}

export class AuthRefreshDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  refreshToken: string;
}