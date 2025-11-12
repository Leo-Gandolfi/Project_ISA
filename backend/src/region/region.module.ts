import { Module } from '@nestjs/common';
import { RegionService } from './region.service';
import { RegionController } from './region.controller';
import { PrismaService } from 'src/database/prisma.service';

@Module({
  providers: [RegionService, PrismaService],
  controllers: [RegionController]
})
export class RegionModule {}
