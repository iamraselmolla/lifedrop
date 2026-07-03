// apps/api/src/app.service.ts

import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      message: 'Blood Donation API is running',
      timestamp: new Date().toISOString(),
    };
  }
}