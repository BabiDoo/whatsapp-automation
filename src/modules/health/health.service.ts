import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
  getHealth() {
    return {
      status: 'ok',
      message: 'API running',
      timestamp: new Date().toISOString(),
    };
  }
}