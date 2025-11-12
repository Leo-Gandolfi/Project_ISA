import { PaginationDto } from "@shared/api/pagination";
import { EntityType } from "@settings/types/domain/enums";

export interface AuditLogFiltersDto extends PaginationDto {
    userId?: string;
    entityType?: EntityType;
    entityId?: string;
}

export interface AuditLogUiListScreenFiltersDto extends PaginationDto {}