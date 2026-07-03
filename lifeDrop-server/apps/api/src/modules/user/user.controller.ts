// apps/api/src/modules/user/user.controller.ts

import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from './user.service';
import {
  UpdateUserProfileDto,
  ChangeUserRoleDto,
  UserListQueryDto,
  ToggleUserStatusDto,
} from './dto/user.dto';
import { JwtGuard } from '@/modules/auth/guards/jwt.guard';
import { RolesGuard } from '@/modules/auth/guards/roles.guard';
import { Roles } from '@/modules/auth/decorators/roles.decorator';
import { CurrentUser } from '@/modules/auth/decorators/current-user.decorator';
import { AuthUser } from '@/modules/auth/types/auth.types';
import { UserRole } from '@prisma/client';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@CurrentUser() user: AuthUser) {
    return this.userService.getUserProfile(user.id);
  }

  @Put('profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update current user profile' })
  async updateProfile(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateUserProfileDto,
  ) {
    return this.userService.updateUserProfile(user.id, dto);
  }

  @Get('list')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all users (admin only)' })
  async listUsers(@Query() query: UserListQueryDto) {
    return this.userService.listUsers(query);
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Get user details by ID' })
  async getUserById(@Param('userId') userId: string) {
    return this.userService.getUserById(userId);
  }

  @Put(':userId/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle user active/inactive status' })
  async toggleUserStatus(
    @Param('userId') userId: string,
    @Body() dto: ToggleUserStatusDto,
  ) {
    return this.userService.toggleUserStatus(userId, dto.isActive);
  }

  @Put(':userId/role')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change user role (super admin only)' })
  async changeUserRole(
    @Param('userId') userId: string,
    @Body() dto: ChangeUserRoleDto,
  ) {
    return this.userService.changeUserRole(userId, dto.role);
  }

  @Delete(':userId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user (super admin only)' })
  async deleteUser(@Param('userId') userId: string) {
    return this.userService.deleteUser(userId);
  }

  @Get('search/:query')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Search users by name or phone' })
  async searchUsers(@Param('query') query: string) {
    return this.userService.searchUsers(query);
  }
}