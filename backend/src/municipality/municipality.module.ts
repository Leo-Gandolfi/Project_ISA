import { Module } from '@nestjs/common';
import { MunicipalityService } from './municipality.service';
import { MunicipalityController } from './municipality.controller';
import { PrismaService } from 'src/database/prisma.service';

@Module({
  providers: [MunicipalityService, PrismaService],
  controllers: [MunicipalityController]
})
export class MunicipalityModule {}
