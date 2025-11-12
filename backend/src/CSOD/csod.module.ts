import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CsodAuthService } from './csod.auth.service';
import { CsodClientService } from './csod.client.service';
import { CsodController } from './csod.controller';

@Module({
  imports: [
    ConfigModule,
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        baseURL: cfg.get<string>('CSOD_BASE_URL'),
        timeout: parseInt(cfg.get<string>('CSOD_TIMEOUT_MS') ?? '15000', 10),
        maxRedirects: 0,
        headers: {
          Accept: 'application/xml', // esperamos XML desse endpoint
        },
      }),
    }),
  ],
  controllers: [CsodController],
  providers: [CsodAuthService, CsodClientService],
  exports: [CsodClientService],
})
export class CsodModule {}
