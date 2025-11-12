import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { LogService } from './log.service';
import { ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { AuditLogFiltersDto } from './dtos/audit-log-filters.dto';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { RoleGuard, Roles } from 'src/auth/guards/role.guard';
import { Role } from 'src/common/consts/role.const';
import { AuditLogUiListScreenFiltersDto } from './dtos/audit-log-list-for-screen-filters.dto';

@ApiBearerAuth('Bearer')
@UseGuards(AuthGuard, RoleGuard)
@Controller('api')
export class LogController {
    constructor(
        private readonly logService: LogService
    ) { }

    @Roles(Role.ADMIN)
    @Get('logs')
    @ApiOperation({ summary: "List audit logs with optional pagination and filtering" })
    async getAll(@Query() filters?: AuditLogFiltersDto) {
        return await this.logService.findAll(filters);
    }

    /* @Roles(Role.ADMIN) */
    @Get('logs/ui-list')
    @ApiOperation({
        summary: 'Minimal listing for UI (screen-specific)'
    })
    async getUiList(@Query() filters?: AuditLogUiListScreenFiltersDto) {
        return await this.logService.findListForScreen(filters);
    }

    @Roles(Role.ADMIN)
    @Get('logs/:id')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Retrieve audit log by ID" })
    async getOne(@Param('id') id: string) {
        return await this.logService.findOne(id);
    }
}
