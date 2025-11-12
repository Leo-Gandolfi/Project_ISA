import { Controller, Get, Param, ParseIntPipe, Query, UseGuards, ValidationPipe } from '@nestjs/common';
import { StateService } from './state.service';
import { StateFiltersDto } from './dtos/state-filters.dto';
import { ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';

@ApiBearerAuth('Bearer')
@UseGuards(AuthGuard)
@Controller('api')
export class StateController {
    constructor(
        private readonly stateService: StateService
    ) { }

    @Get('states')
    @ApiOperation({ summary: "List states with optional pagination and filtering" })
    async getAll(@Query(new ValidationPipe({ transform: true, whitelist: true })) filters?: StateFiltersDto) {
        return await this.stateService.findAll(filters);
    }

    @Get('states/:id')
    @ApiParam({ name: 'id', schema: { type: 'integer', format: 'int32' } })
    @ApiOperation({ summary: "Retrieve state by ID" })
    async getOne(@Param('id', ParseIntPipe) id: number) {
        return await this.stateService.findOne(id);
    }
}
