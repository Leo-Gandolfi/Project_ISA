import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { MunicipalityFiltersDto } from './dtos/municipality-filters.dto';
import { PaginationService } from 'src/common/services/pagination.service';
import { PaginatedResponse } from 'src/common/interfaces/pagination.interface';
import { Municipality } from 'generated/prisma';

@Injectable()
export class MunicipalityService {
    constructor(
        private readonly prisma: PrismaService
    ) { }

    async findAll(filters?: MunicipalityFiltersDto): Promise<PaginatedResponse<Municipality> | Municipality[]> {
        const where = {
            ...(filters?.name && {
                name: {
                    contains: filters.name
                }
            }),
            ...(filters?.stateId && { state_id: filters.stateId }),
            ...(filters?.stateAcronym && {
                state: {
                    acronym: filters.stateAcronym
                }
            }),
            ...(filters?.stateName && {
                state: {
                    name: {
                        contains: filters.stateName
                    }
                }
            }),
            ...(filters?.regionId && {
                state: {
                    region_id: filters.regionId
                }
            }),
            ...(filters?.regionAcronym && {
                state: {
                    region: {
                        acronym: filters.regionAcronym
                    }
                }
            }),
            ...(filters?.regionName && {
                state: {
                    region: {
                        name: {
                            contains: filters.regionName
                        }
                    }
                }
            })
        };

        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.municipality.findMany({ where });
        }
        const { page, limit } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [municipalities, total] = await Promise.all([
            this.prisma.municipality.findMany({
                where,
                skip,
                take
            }),
            this.prisma.municipality.count({ where }),
        ]);

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(municipalities, meta);
    }

    async findOne(id: number): Promise<Municipality> {
        const municipality = await this.prisma.municipality.findUnique({
            where: { id }
        });

        if (!municipality) throw new NotFoundException("Município não encontrado.");

        return municipality;
    }
}
