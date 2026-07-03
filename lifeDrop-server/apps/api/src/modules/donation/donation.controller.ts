// apps/api/src/modules/donation/donation.controller.ts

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
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DonationService } from './donation.service';
import { DonationApprovalService } from './services/donation-approval.service';
import { DonationEditService } from './services/donation-edit.service';
import {
  SubmitDonationHistoryDto,
  UpdateDonationHistoryDto,
  ApproveDonationDto,
  RejectDonationDto,
  DonationListQueryDto,
  CreateDonationHistoryDto,
} from './dto/donation.dto';
import { JwtGuard } from '@/modules/auth/guards/jwt.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { AuthUser } from '@/modules/auth/types/auth.types';
import { UserRole } from '@prisma/client';

@ApiTags('Donations')
@Controller('donations')
export class DonationController {
  constructor(
    private readonly donationService: DonationService,
    private readonly approvalService: DonationApprovalService,
    private readonly editService: DonationEditService,
  ) {}

  @Post('submit')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit donation history' })
  async submitDonationHistory(
    @CurrentUser() user: AuthUser,
    @Body() dto: SubmitDonationHistoryDto,
  ) {
    return this.donationService.submitDonationHistory(user.id, dto);
  }

  @Get('me/history')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current donor donation history' })
  async getDonorHistory(
    @CurrentUser() user: AuthUser,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.donationService.getDonorDonationHistory(user.id, page, limit);
  }

  @Get('me/statistics')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current donor donation statistics' })
  async getDonorStatistics(@CurrentUser() user: AuthUser) {
    return this.donationService.getDonorDonationStatistics(user.id);
  }

  @Get('me/:donationId')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get specific donation record' })
  async getDonationById(
    @CurrentUser() user: AuthUser,
    @Param('donationId') donationId: string,
  ) {
    return this.donationService.getDonationById(donationId, user.id);
  }

  @Put('me/:donationId')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Edit donation history (30 min after approval)' })
  async editDonationHistory(
    @CurrentUser() user: AuthUser,
    @Param('donationId') donationId: string,
    @Body() dto: UpdateDonationHistoryDto,
  ) {
    return this.editService.editDonationHistory(
      donationId,
      user.id,
      dto,
    );
  }

  @Delete('me/:donationId')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete donation history (before approval)' })
  async deleteDonationHistory(
    @CurrentUser() user: AuthUser,
    @Param('donationId') donationId: string,
  ) {
    return this.donationService.deleteDonationHistory(donationId, user.id);
  }

  @Get('list')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all donation histories (admin only)' })
  async listDonationHistories(@Query() query: DonationListQueryDto) {
    return this.donationService.listDonationHistories(query);
  }

  @Get('pending-approvals')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get pending approval donations' })
  async getPendingApprovals(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.donationService.getPendingApprovals(page, limit);
  }

  @Put(':donationId/approve')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve donation history' })
  async approveDonation(
    @CurrentUser() user: AuthUser,
    @Param('donationId') donationId: string,
    @Body() dto: ApproveDonationDto,
  ) {
    return this.approvalService.approveDonation(donationId, user.id, dto);
  }

  @Put(':donationId/reject')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reject donation history' })
  async rejectDonation(
    @CurrentUser() user: AuthUser,
    @Param('donationId') donationId: string,
    @Body() dto: RejectDonationDto,
  ) {
    return this.approvalService.rejectDonation(
      donationId,
      user.id,
      dto.reason,
    );
  }

  @Post('create-manual')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create donation history manually (admin only)',
  })
  async createDonationManually(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateDonationHistoryDto,
  ) {
    return this.donationService.createDonationHistoryManually(
      dto,
      user.id,
    );
  }

  @Get('statistics/dashboard')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get donation statistics' })
  async getStatistics() {
    return this.donationService.getStatistics();
  }

  @Get('search/by-donor/:donorId')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Search donations by donor' })
  async searchByDonor(
    @Param('donorId') donorId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.donationService.getDonorDonationHistory(
      // Need to get userId from donorId first
      '',
      page,
      limit,
    );
  }

  @Get('search/by-blood-group/:bloodGroup')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Search donations by blood group' })
  async searchByBloodGroup(
    @Param('bloodGroup') bloodGroup: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.donationService.searchByBloodGroup(bloodGroup, page, limit);
  }
}