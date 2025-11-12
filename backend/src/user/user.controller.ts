import { Body, Controller, Get, Param, Put, Query, UseGuards, ValidationPipe } from '@nestjs/common';
import { UserService } from './user.service';
import { ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { UserFiltersDto } from './dtos/user-filters.dto';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { RoleGuard } from 'src/auth/guards/role.guard';
import { Roles } from 'src/auth/decorators/role.decorator';
import { Role } from 'src/common/consts/role.const';
import { UpdateUserRolesDto } from './dtos/update-user-roles.dto';

@ApiBearerAuth('Bearer')
@UseGuards(AuthGuard, RoleGuard)
@Controller('api')
export class UserController {
    constructor(
        private readonly userService: UserService
    ) { }

    @Get('users')
    @ApiOperation({ summary: "List users with optional pagination and filtering" })
    async getAll(@Query() filters?: UserFiltersDto) {
        return await this.userService.findAll(filters);
    }

    @Get('users/:id')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Retrieve user by ID" })
    async getOne(@Param('id') id: string) {
        return await this.userService.findOne(id);
    }

    @Roles(Role.ADMIN)
    @Put('users/:id/roles')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Updates the roles linked to the user" })
    async updateUserRoles(
        @Param('id') id: string,
        @Body(ValidationPipe) dto: UpdateUserRolesDto
    ) {
        return await this.userService.updateUserRoles(id, dto);
    }
}
