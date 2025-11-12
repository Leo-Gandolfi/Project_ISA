import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { RegionFiltersDto } from './dtos/region-filters.dto';
import { PaginationService } from 'src/common/services/pagination.service';
import { PaginatedResponse } from 'src/common/interfaces/pagination.interface';
import { Region } from 'generated/prisma';

@Injectable()
export class RegionService {
    constructor(
        private readonly prisma: PrismaService
    ) { }

    async findAll(filters?: RegionFiltersDto): Promise<PaginatedResponse<Region> | Region[]> {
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
            })
        };

        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.region.findMany({ where });
        }
        const { page, limit } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [regions, total] = await Promise.all([
            this.prisma.region.findMany({
                where,
                skip,
                take
            }),
            this.prisma.region.count({ where }),
        ]);

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(regions, meta);
    }

    async findOne(id: number): Promise<Region> {
        const region = await this.prisma.region.findUnique({
            where: { id }
        });

        if (!region) throw new NotFoundException("Região não encontrada.");

        return region;
    }
}
