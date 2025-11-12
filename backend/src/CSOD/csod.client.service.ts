import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { CsodAuthService } from './csod.auth.service';

@Injectable()
export class CsodClientService {
  private readonly logger = new Logger(CsodClientService.name);

  constructor(
    private readonly http: HttpService,
    private readonly auth: CsodAuthService,
  ) {}

  async getJobRequisitionDetails(params: Record<string, any> = {}): Promise<string> {
    const token = await this.auth.getAccessToken();
    try {
      const resp = await firstValueFrom(
        this.http.get<string>('/recruiting/jobrequisitiondetails', {
          params,
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'text' as any, // garantir XML como string
        }),
      );
      return resp.data;
    } catch (e) {
      const err = e as AxiosError;
      const status = err.response?.status;
      const data =
        typeof err.response?.data === 'string'
          ? err.response?.data
          : JSON.stringify(err.response?.data);
      this.logger.error(
        `Erro CSOD JobRequisitionDetails - status:${status} - data:${data}`,
      );
      throw e;
    }
  }
}
