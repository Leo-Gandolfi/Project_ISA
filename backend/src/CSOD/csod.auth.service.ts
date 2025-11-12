import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

type TokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number; // segundos
  scope?: string;
};

@Injectable()
export class CsodAuthService {
  private readonly logger = new Logger(CsodAuthService.name);
  private cached?: { token: string; exp: number };

  constructor(private readonly cfg: ConfigService) {}

  private now(): number {
    return Math.floor(Date.now() / 1000);
  }

  async getAccessToken(): Promise<string> {
    if (this.cached && this.cached.exp - 60 > this.now()) {
      return this.cached.token;
    }

    const url = this.cfg.get<string>('CSOD_TOKEN_URL')!;
    const clientId = this.cfg.get<string>('CSOD_CLIENT_ID')!;
    const clientSecret = this.cfg.get<string>('CSOD_CLIENT_SECRET')!;
    const scope = this.cfg.get<string>('CSOD_SCOPE'); // opcional

    const body = new URLSearchParams();
    body.set('grant_type', 'client_credentials');
    body.set('client_id', clientId);
    body.set('client_secret', clientSecret);
    if (scope && scope.trim().length > 0) {
      body.set('scope', scope);
    }

    const resp = await axios.post<TokenResponse>(url, body.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 15000,
      
    });

    const { access_token, expires_in } = resp.data;
    this.cached = { token: access_token, exp: this.now() + (expires_in ?? 3600) };
    this.logger.debug('CSOD access_token obtido com sucesso');
    return access_token;
  }
}
