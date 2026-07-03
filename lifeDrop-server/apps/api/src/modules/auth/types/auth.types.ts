// apps/api/src/modules/auth/types/auth.types.ts

import { UserRole, DonorStatus } from '@prisma/client';
import { Request } from 'express';

export interface TokenPayload {
  sub: string;
  iat?: number;
  exp?: number;
}

export interface AuthUser {
  id: string;
  email?: string;
  phone: string;
  role: UserRole;
  refreshToken?: string;
}

export interface AuthResponse {
  message: string;
  user: {
    id: string;
    email?: string;
    phone: string;
    role: UserRole;
    donorStatus?: DonorStatus;
  };
  accessToken: string;
  refreshToken: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}