import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { JobFiltersDto } from './dtos/job-filters.dto';
import { EntityType, Job, Visibility } from 'generated/prisma';
import { CreateJobDto } from './dtos/create-job.dto';
import { UpdateJobDto } from './dtos/update-job.dto';
import { PaginationService } from 'src/common/services/pagination.service';
import { PaginatedResponse } from 'src/common/interfaces/pagination.interface';
import { Request as RequestExpress } from 'express';
import { CurrentUser } from 'src/common/interfaces/user.interface';
import { Role } from 'src/common/consts/role.const';
import { CustomHttpError } from 'src/common/utils/custom-http-error';
import { ErrorCodes } from 'src/auth/dtos/error-codes.enum';
import { handleError } from 'src/common/utils/handle-error';
import { UpdateJobStatusDto } from './dtos/update-job-status.dto';
import { LogService } from 'src/log/log.service';
import { CreateAuditLogDto } from 'src/log/dtos/create-audit-log.dto';
import { Action, Message } from 'src/log/mappings/audit.mappings';
import { deleted } from 'src/common/utils/http-success';

@Injectable()
export class JobService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly log: LogService
    ) { }

    async findAll(req: RequestExpress & { user: CurrentUser }, filters?: JobFiltersDto): Promise<PaginatedResponse<Job> | Job[]> {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        if (!isAdmin && typeof filters?.visibility !== 'undefined') {
            throw new CustomHttpError('Você não tem permissão de filtrar por visibilidade.',
                ErrorCodes.INSUFFICIENT_ROLE,
                HttpStatus.BAD_REQUEST
            );
        }

        const where = {
            ...(filters?.status && { status: filters.status }),
            ...(filters?.contractType && { contract_type: filters.contractType }),
            ...(isAdmin && filters?.visibility && { visibility: filters.visibility }),
            ...(!isAdmin ? { visibility: Visibility.PUBLICA } : {}),
            ...(filters?.title && {
                title: {
                    contains: filters.title
                }
            }),
            ...(filters?.area && {
                area: {
                    contains: filters.area
                }
            }),
            ...(filters?.locality && {
                locality: {
                    contains: filters.locality
                }
            })
        }

        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.job.findMany();
        }
        const { page, limit, order } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [jobs, total] = await Promise.all([
            this.prisma.job.findMany({
                where,
                orderBy: {
                    created_at: order,
                },
                skip,
                take
            }),
            this.prisma.job.count({ where }),
        ]);

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(jobs, meta);
    }

    async findOne(id: string): Promise<Job> {
        const job = await this.prisma.job.findUnique({
            where: { id }
        });

        if (!job) throw new NotFoundException("Vaga não encontrada.");

        return job;
    }

    async createJob(req: RequestExpress & { user: CurrentUser }, dto: CreateJobDto): Promise<Job> {
        try {
            const job = await this.prisma.job.create({
                data: {
                    title: dto.title,
                    area: dto.area,
                    locality: dto.locality,
                    status: dto.status,
                    visibility: dto.visibility,
                    contract_type: dto.contractType,
                    responsibilities: dto.responsibilities,
                    requirements: {
                        create: dto.requirements.map(r => ({
                            requirement: r.requirement,
                            requirement_type: r.requirementType
                        }))
                    }
                },
                include: {
                    requirements: true
                }
            })

            const logDto: CreateAuditLogDto = {
                action: Action.VAGA_CRIADA,
                message: Message.VAGA_CRIADA(job.title),
                userId: req.user.id,
                entityType: EntityType.VAGA,
                entityId: job.id,
                data: { job_id: job.id }
            }

            await this.log.createLog(logDto);

            return job;
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async updateJob(id: string, dto: UpdateJobDto) {
        await this.findOne(id);

        const { requirements, ...jobData } = dto;

        try {
            return this.prisma.$transaction(async (tx) => {
                await tx.job.update({
                    where: { id },
                    data: jobData,
                });

                if (requirements) {
                    await tx.requirement.deleteMany({ where: { job_id: id } });
                    if (requirements.length) {
                        await tx.requirement.createMany({
                            data: requirements.map((r) => ({
                                job_id: id,
                                requirement: r.requirement,
                                requirement_type: r.requirementType,
                            })),
                            skipDuplicates: true,
                        });
                    }
                }

                return tx.job.findUnique({
                    where: { id },
                    include: { requirements: true },
                });
            });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async updateJobStatus(id: string, dto: UpdateJobStatusDto) {
        await this.findOne(id);

        try {
            return this.prisma.$transaction(async (tx) => {
                await tx.job.update({
                    where: { id },
                    data: dto
                });

                return tx.job.findUnique({
                    where: { id },
                    include: { requirements: true },
                });
            });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async deleteJob(id: string) {
        await this.findOne(id);

        try {
            await this.prisma.job.delete({
                where: { id }
            });

            return deleted("Vaga removida com sucesso!", { id })
        }
        catch (error) {
            throw handleError(error);
        }
    }
}
