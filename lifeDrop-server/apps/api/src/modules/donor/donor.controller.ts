// apps/api/src/modules/donor/donor.controller.ts

import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DonorService } from './donor.service';
import { DonorEligibilityService } from './services/donor-eligibility.service';
import {
  CreateDonorDto,
  UpdateDonorProfileDto,
  ApproveDonorDto,
  RejectDonorDto,
  DonorListQueryDto,
  UpdateDonorMedicalInfoDto,
  ToggleDonorAvailabilityDto,
} from './dto/donor.dto';
import { JwtGuard } from '@/modules/auth/guards/jwt.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { AuthUser } from '@/modules/auth/types/auth.types';
import { UserRole } from '@prisma/client';

@ApiTags('Donors')
@Controller('donors')
export class DonorController {
  constructor(
    private readonly donorService: DonorService,
    private readonly eligibilityService: DonorEligibilityService,
  ) {}

  @Get('me')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current donor profile' })
  async getCurrentDonorProfile(@CurrentUser() user: AuthUser) {
    return this.donorService.getDonorByUserId(user.id);
  }

  @Put('me/profile')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current donor profile' })
  async updateCurrentProfile(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateDonorProfileDto,
  ) {
    return this.donorService.updateDonorProfile(user.id, dto);
  }

  @Patch('me/availability')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle donation availability' })
  async toggleAvailability(
    @CurrentUser() user: AuthUser,
    @Body() dto: ToggleDonorAvailabilityDto,
  ) {
    return this.donorService.toggleDonorAvailability(user.id, dto.isAvailable);
  }

  @Get('me/eligibility')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check current donor eligibility' })
  async checkEligibility(@CurrentUser() user: AuthUser) {
    return this.eligibilityService.checkDonorEligibility(user.id);
  }

  @Get('list')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all donors (admin only)' })
  async listDonors(@Query() query: DonorListQueryDto) {
    return this.donorService.listDonors(query);
  }

  @Get('pending-approvals')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List pending donor approvals' })
  async getPendingApprovals(@Query('page') page = 1, @Query('limit') limit = 20) {
    return this.donorService.getPendingApprovals(page, limit);
  }

  @Get('search')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Search donors by criteria' })
  async searchDonors(@Query() query: DonorListQueryDto) {
    return this.donorService.listDonors(query);
  }

  @Get('available/:bloodGroup')
  @ApiOperation({ summary: 'Get available donors by blood group' })
  async getAvailableDonorsByBloodGroup(@Param('bloodGroup') bloodGroup: string) {
    return this.donorService.getAvailableDonorsByBloodGroup(bloodGroup);
  }

  @Get(':donorId')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get donor details' })
  async getDonorById(@Param('donorId') donorId: string) {
    return this.donorService.getDonorById(donorId);
  }

  @Post('create')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create donor profile manually (admin only) - for existing donors',
  })
  async createDonorManually(@Body() dto: CreateDonorDto) {
    return this.donorService.createDonorManually(dto);
  }

  @Put(':donorId/approve')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve donor registration' })
  async approveDonor(
    @Param('donorId') donorId: string,
    @Body() dto: ApproveDonorDto,
  ) {
    return this.donorService.approveDonor(donorId);
  }

  @Put(':donorId/reject')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reject donor registration' })
  async rejectDonor(
    @Param('donorId') donorId: string,
    @Body() dto: RejectDonorDto,
  ) {
    return this.donorService.rejectDonor(donorId, dto.reason);
  }

  @Put(':donorId/medical-info')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update donor medical information (admin only)' })
  async updateMedicalInfo(
    @Param('donorId') donorId: string,
    @Body() dto: UpdateDonorMedicalInfoDto,
  ) {
    return this.donorService.updateDonorMedicalInfo(donorId, dto);
  }

  @Get('statistics/dashboard')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get donor statistics' })
  async getDonorStatistics() {
    return this.donorService.getDonorStatistics();
  }
}