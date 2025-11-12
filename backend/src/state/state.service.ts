import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { StateFiltersDto } from './dtos/state-filters.dto';
import { PaginationService } from 'src/common/services/pagination.service';
import { State } from 'generated/prisma';
import { PaginatedResponse } from 'src/common/interfaces/pagination.interface';

@Injectable()
export class StateService {
    constructor(
        private readonly prisma: PrismaService
    ) { }

    async findAll(filters?: StateFiltersDto): Promise<PaginatedResponse<State> | State[]> {
        const where = {
            ...(filters?.acronym && {
                acronym: {
                    contains: filters.acronym
                }
            }),
            ...(filters?.name && {
                name: {
                    contains: filters.name
                }
            }),
            ...(filters?.regionId && { region_id: filters.regionId }),
            ...(filters?.regionAcronym && {
                region: {
                    acronym: filters.regionAcronym
                }
            }),
            ...(filters?.regionName && {
                region: {
                    name: {
                        contains: filters.regionName
                    }
                }
            })
        };

        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.state.findMany({ where });
        }
        const { page, limit } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [states, total] = await Promise.all([
            this.prisma.state.findMany({
                where,
                skip,
                take
            }),
            this.prisma.state.count({ where }),
        ]);

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(states, meta);
    }

    async findOne(id: number): Promise<State> {
        const state = await this.prisma.state.findUnique({
            where: { id }
        });

        if (!state) throw new NotFoundException("Estado não encontrado.");

        return state;
    }
}
