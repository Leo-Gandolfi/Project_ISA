import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { CreateAuditLogDto } from './dtos/create-audit-log.dto';
import { AuditLog } from 'generated/prisma';
import { AuditLogFiltersDto } from './dtos/audit-log-filters.dto';
import { PaginatedResponse } from 'src/common/interfaces/pagination.interface';
import { PaginationService } from 'src/common/services/pagination.service';
import { handleError } from 'src/common/utils/handle-error';
import { deleted } from 'src/common/utils/http-success';
import { AuditLogUiListItem } from './types/audit-log-ui-list-item.type';
import { AUDIT_LOG_UI_SELECT } from './consts/audit-log-ui-select.const';
import { AuditLogUiListScreenFiltersDto } from './dtos/audit-log-list-for-screen-filters.dto';
import { EmployeePortalService } from 'src/employee-portal/employee-portal.service';

@Injectable()
export class LogService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly employeePortalService: EmployeePortalService,
    ) { }

    async findAll(
        filters?: AuditLogFiltersDto
    ): Promise<PaginatedResponse<AuditLog> | AuditLog[]> {
        const where = {
            ...(filters?.userId && { user_id: filters.userId }),
            ...(filters?.entityType && { entity_type: filters.entityType }),
            ...(filters?.entityId && { entity_id: filters.entityId })
        };

        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.auditLog.findMany({ where });
        }
        const { page, limit } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [auditLogs, total] = await Promise.all([
            this.prisma.auditLog.findMany({
                where,
                skip,
                take
            }),
            this.prisma.auditLog.count({ where }),
        ]);

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(auditLogs, meta);
    }

    async findListForScreen(
        filters?: AuditLogUiListScreenFiltersDto
    ): Promise<PaginatedResponse<AuditLogUiListItem> | AuditLog[]> {
        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.auditLog.findMany({
                orderBy: { created_at: 'desc' },
            });
        }

        const { page, limit, order } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [rows, total] = await Promise.all([
            this.prisma.auditLog.findMany({
                select: AUDIT_LOG_UI_SELECT,
                orderBy: { created_at: order },
                skip,
                take,
            }),
            this.prisma.auditLog.count(),
        ]);

        const items: AuditLogUiListItem[] = await Promise.all(
            rows.map(async (row) => {
                const userName = await this.employeePortalService.getUserNameBySsoId(
                    row.user.sso_id,
                );

                return {
                    id: row.id,
                    userId: row.user.id,
                    userName,
                    message: row.message,
                    createdAt: row.created_at,
                };
            }),
        );

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(items, meta);
    }

    async findOne(id: string): Promise<AuditLog> {
        const auditLog = await this.prisma.auditLog.findUnique({
            where: { id }
        });

        if (!auditLog) throw new NotFoundException("Log de auditoria não encontrado.");

        return auditLog;
    }

    async createLog(dto: CreateAuditLogDto): Promise<AuditLog> {
        try {
            return await this.prisma.auditLog.create({
                data: {
                    action: dto.action,
                    message: dto.message,
                    user_id: dto.userId,
                    entity_type: dto.entityType,
                    entity_id: dto.entityId,
                    data: dto.data
                }
            });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async deleteLog(id: string) {
        await this.findOne(id);

        try {
            await this.prisma.auditLog.delete({
                where: { id }
            });

            return deleted("Log de auditoria removido com sucesso!", { id })
        }
        catch (error) {
            throw handleError(error);
        }
    }
}
