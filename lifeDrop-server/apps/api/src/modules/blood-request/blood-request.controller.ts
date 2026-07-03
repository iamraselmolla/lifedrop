// apps/api/src/modules/blood-request/blood-request.controller.ts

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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BloodRequestService } from './blood-request.service';
import { BloodRequestMatchingService } from './services/blood-request-matching.service';
import { BloodRequestAssignmentService } from './services/blood-request-assignment.service';
import {
  CreateBloodRequestDto,
  UpdateBloodRequestDto,
  BloodRequestListQueryDto,
  AcceptBloodRequestDto,
  CompleteAssignmentDto,
  ReassignDonorDto,
  MatchDonorsDto,
} from './dto/blood-request.dto';
import { JwtGuard } from '@/modules/auth/guards/jwt.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { AuthUser } from '@/modules/auth/types/auth.types';
import { UserRole } from '@prisma/client';

@ApiTags('Blood Requests')
@Controller('blood-requests')
export class BloodRequestController {
  constructor(
    private readonly bloodRequestService: BloodRequestService,
    private readonly matchingService: BloodRequestMatchingService,
    private readonly assignmentService: BloodRequestAssignmentService,
  ) {}

  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create blood request (guest or authenticated)' })
  async createBloodRequest(@Body() dto: CreateBloodRequestDto) {
    return this.bloodRequestService.createBloodRequest(dto);
  }

  @Get('list')
  @ApiOperation({ summary: 'List all blood requests' })
  async listBloodRequests(@Query() query: BloodRequestListQueryDto) {
    return this.bloodRequestService.listBloodRequests(query);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active blood requests' })
  async getActiveRequests(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.bloodRequestService.getActiveRequests(page, limit);
  }

  @Get('urgent')
  @ApiOperation({ summary: 'Get urgent and emergency requests' })
  async getUrgentRequests(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.bloodRequestService.getUrgentRequests(page, limit);
  }

  @Get('near-me')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get nearby blood requests' })
  async getNearbyRequests(
    @CurrentUser() user: AuthUser,
    @Query('radiusKm') radiusKm = 25,
  ) {
    return this.bloodRequestService.getNearbyRequests(user.id, radiusKm);
  }

  @Get(':requestId')
  @ApiOperation({ summary: 'Get blood request details' })
  async getBloodRequestDetails(@Param('requestId') requestId: string) {
    return this.bloodRequestService.getBloodRequestById(requestId);
  }

  @Put(':requestId')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update blood request' })
  async updateBloodRequest(
    @Param('requestId') requestId: string,
    @Body() dto: UpdateBloodRequestDto,
  ) {
    return this.bloodRequestService.updateBloodRequest(requestId, dto);
  }

  @Post(':requestId/accept')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Donor accepts blood request' })
  async acceptBloodRequest(
    @CurrentUser() user: AuthUser,
    @Param('requestId') requestId: string,
    @Body() dto: AcceptBloodRequestDto,
  ) {
    return this.assignmentService.assignDonorToRequest(
      requestId,
      user.id,
      dto,
    );
  }

  @Post(':requestId/match-donors')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Find and match eligible donors for request' })
  async matchDonorsForRequest(
    @Param('requestId') requestId: string,
    @Body() dto: MatchDonorsDto,
  ) {
    return this.matchingService.matchDonorsForRequest(requestId, dto);
  }

  @Post(':requestId/assign-donor/:donorId')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Manually assign donor to request (admin only)' })
  async assignDonor(
    @Param('requestId') requestId: string,
    @Param('donorId') donorId: string,
  ) {
    return this.assignmentService.adminAssignDonor(requestId, donorId);
  }

  @Put(':requestId/reassign/:assignmentId')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Reassign donor if original donor cannot donate',
  })
  async reassignDonor(
    @Param('requestId') requestId: string,
    @Param('assignmentId') assignmentId: string,
    @Body() dto: ReassignDonorDto,
  ) {
    return this.assignmentService.reassignDonor(
      requestId,
      assignmentId,
      dto.newDonorId,
    );
  }

  @Post(':requestId/assignments/:assignmentId/complete')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mark donation as completed' })
  async completeAssignment(
    @CurrentUser() user: AuthUser,
    @Param('requestId') requestId: string,
    @Param('assignmentId') assignmentId: string,
    @Body() dto: CompleteAssignmentDto,
  ) {
    return this.assignmentService.completeAssignment(
      assignmentId,
      user.id,
      dto,
    );
  }

  @Put(':requestId/cancel')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel blood request' })
  async cancelBloodRequest(@Param('requestId') requestId: string) {
    return this.bloodRequestService.cancelBloodRequest(requestId);
  }

  @Get('statistics/dashboard')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get blood request statistics' })
  async getStatistics() {
    return this.bloodRequestService.getStatistics();
  }

  @Get('search/by-blood-group/:bloodGroup')
  @ApiOperation({ summary: 'Search requests by blood group' })
  async searchByBloodGroup(@Param('bloodGroup') bloodGroup: string) {
    return this.bloodRequestService.searchByBloodGroup(bloodGroup);
  }

  @Get('search/by-district/:district')
  @ApiOperation({ summary: 'Search requests by district' })
  async searchByDistrict(@Param('district') district: string) {
    return this.bloodRequestService.searchByDistrict(district);
  }
}