import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from 'generated/prisma';
import { PrismaService } from 'src/database/prisma.service';
import { UpdateUserRolesDto } from './dtos/update-user-roles.dto';
import { PaginatedResponse } from 'src/common/interfaces/pagination.interface';
import { UserFiltersDto } from './dtos/user-filters.dto';
import { PaginationService } from 'src/common/services/pagination.service';
import { updated } from 'src/common/utils/http-success';;
import { UserWithName } from './types/user-with-name.type';;
import { EmployeePortalService } from 'src/employee-portal/employee-portal.service';

@Injectable()
export class UserService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly employeePortalService: EmployeePortalService,
    ) { }

    async findAll(filters?: UserFiltersDto): Promise<PaginatedResponse<UserWithName> | User[]> {
        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.user.findMany();
        }

        const { page, limit, order } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                orderBy: {
                    created_at: order,
                },
                skip,
                take
            }),
            this.prisma.user.count(),
        ]);

        const usersWithName: UserWithName[] = await Promise.all(
            users.map(async (user) => ({
                ...user,
                name: await this.employeePortalService.getUserNameBySsoId(user.sso_id),
            })),
        );

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(usersWithName, meta);
    }

    async findOne(id: string): Promise<User> {
        const user = await this.prisma.user.findUnique({
            where: { id }
        });

        if (!user) throw new NotFoundException("Usuário não encontrado.");

        return user;
    }

    async updateUserRoles(id: string, dto: UpdateUserRolesDto) {
        const user = await this.findOne(id);

        const userName = await this.employeePortalService.getUserNameBySsoId(user.sso_id);

        const found = await this.employeePortalService.searchIntegrationUserByName(userName);

        if (!found) {
            throw new NotFoundException(
                `Usuário '${userName}' não encontrado no provedor de SSO/Integração`,
            );
        }

        const currentRoles = this.extractRoleIdsFromUser(found);

        const toAdd = dto.toAdd ?? [];
        const toRemove = dto.toRemove ?? [];

        const toAddSet = new Set(toAdd);
        const toRemoveSet = new Set(toRemove);

        const afterRemoval = currentRoles.filter((rid) => !toRemoveSet.has(rid));

        const finalRoles = Array.from(new Set([...afterRemoval, ...toAddSet]));

        await this.employeePortalService.updateIntegrationUserRoles(user.sso_id, finalRoles);

        await this.bumpUserVersion(user.id);

        return updated('Roles do usuário atualizadas com sucesso!', { id });
    }

    private async bumpUserVersion(id: string) {
        await this.prisma.user.update({
            where: { id },
            data: { token_version: { increment: 1 } },
        });
    }

    private extractRoleIdsFromUser(user: any): string[] {
        const roles = user?.roles ?? [];
        return roles
            .map((r: any) => (typeof r === 'string' ? r : r?.id))
            .filter((id: any): id is string => Boolean(id));
    }
}
