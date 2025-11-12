import { Controller, Get, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { RegionService } from './region.service';
import { RegionFiltersDto } from './dtos/region-filters.dto';
import { ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';

@ApiBearerAuth('Bearer')
@UseGuards(AuthGuard)
@Controller('api')
export class RegionController {
    constructor(
        private readonly regionService: RegionService
    ) { }

    @Get('regions')
    @ApiOperation({ summary: "List regions with optional pagination and filtering" })
    async getAll(@Query() filters?: RegionFiltersDto) {
        return await this.regionService.findAll(filters);
    }

    @Get('regions/:id')
    @ApiParam({ name: 'id', schema: { type: 'integer', format: 'int32' } })
    @ApiOperation({ summary: "Retrieve region by ID" })
    async getOne(@Param('id', ParseIntPipe) id: number) {
        return await this.regionService.findOne(id);
    }
}
