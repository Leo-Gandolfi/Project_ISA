import { Controller, Get, Param, ParseIntPipe, Query, UseGuards, ValidationPipe } from '@nestjs/common';
import { MunicipalityService } from './municipality.service';
import { MunicipalityFiltersDto } from './dtos/municipality-filters.dto';
import { ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';

@ApiBearerAuth('Bearer')
@UseGuards(AuthGuard)
@Controller('api')
export class MunicipalityController {
    constructor(
        private readonly municipalityService: MunicipalityService
    ) { }

    @Get('municipalities')
    @ApiOperation({ summary: "List states with optional pagination and filtering" })
    async getAll(@Query(new ValidationPipe({ transform: true, whitelist: true })) filters?: MunicipalityFiltersDto) {
        return await this.municipalityService.findAll(filters);
    }

    @Get('municipalities/:id')
    @ApiParam({ name: 'id', schema: { type: 'integer', format: 'int32' } })
    @ApiOperation({ summary: "Retrieve state by ID" })
    async getOne(@Param('id', ParseIntPipe) id: number) {
        return await this.municipalityService.findOne(id);
    }
}
