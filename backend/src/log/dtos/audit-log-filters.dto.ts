import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { EntityType } from 'generated/prisma';
import { PaginationDto } from 'src/common/dtos/pagination.dto';

export class AuditLogFiltersDto extends PaginationDto {
    @ApiPropertyOptional({
        description: 'Filter audit logs by user id',
    })
    @IsOptional()
    @IsString()
    userId?: string;

    @ApiPropertyOptional({
        description: 'Filter audit logs by entity type',
        enum: EntityType,
        enumName: 'EntityType',
    })
    @IsOptional()
    @IsEnum(EntityType)
    entityType?: EntityType;

    @ApiPropertyOptional({
        description: 'Filter audit logs by entity id',
    })
    @IsOptional()
    @IsString()
    entityId?: string;
}
