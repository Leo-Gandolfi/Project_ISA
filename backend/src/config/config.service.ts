import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {

  getApiPortalUrl(): string {
    return process.env.API_PORTAL_URL || '';
  }
  
}