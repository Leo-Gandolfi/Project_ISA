import { BadRequestException, ForbiddenException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { S3Service } from 'src/s3/s3.service';
import { Request as RequestExpress } from 'express';
import { CurrentUser } from 'src/common/interfaces/user.interface';
import { ResumeFiltersDto } from './dtos/resume-filters.dto';
import { CreateReviewNoteDto } from './dtos/create-review-note.dto';
import { UpdateReviewNoteDto } from './dtos/update-review-note.dto';
import { PaginationService } from 'src/common/services/pagination.service';
import { ResumeEducationsDto, ResumeExperiencesDto, ResumeInformationsDto } from './dtos/resume-informations.dto';
import { Role } from 'src/common/consts/role.const';
import { EntityType, Resume, ResumeStatus, Visibility } from 'generated/prisma';
import { PaginatedResponse } from 'src/common/interfaces/pagination.interface';
import { handleError } from 'src/common/utils/handle-error';
import { UpdateResumeInformationsDto } from './dtos/update-resume-informations.dto';
import { BATCH_SIZE } from 'src/common/consts/batch-size.const';
import { PrismaTx } from 'src/database/types/prisma-tx';
import { ResumeWithUrls } from './types/resume-with-urls.type';
import { LogService } from 'src/log/log.service';
import { CreateAuditLogDto } from 'src/log/dtos/create-audit-log.dto';
import { Action, Message } from 'src/log/mappings/audit.mappings';
import { ResumeUiListItem } from './types/resume-ui-list-item.type';
import { ResumeUiRow } from './types/resume-ui-row.type';
import { RESUME_UI_SELECT } from './consts/resume-ui-select.const';
import { randomUUID } from 'crypto';
import { ResumeUiListScreenFiltersDto } from './dtos/resume-list-for-screen-filters.dto';
import { forbidWhen } from 'src/common/utils/permission-helpers';
import { ApiSuccess, created, deleted, updated } from 'src/common/utils/http-success';

@Injectable()
export class ResumeService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly s3: S3Service,
        private readonly log: LogService
    ) { }

    async findAll(
        req: RequestExpress & { user: CurrentUser },
        filters?: ResumeFiltersDto
    ): Promise<PaginatedResponse<ResumeWithUrls> | ResumeWithUrls[]> {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        const where = {
            ...(!isAdmin ? {
                OR: [
                    { job: { is: { visibility: Visibility.PUBLICA } } },
                    { job_id: null }
                ]
            }
                : {}),
            ...(filters?.jobId && { job_id: filters.jobId }),
            ...(filters?.candidateId && { uploaded_by_id: filters.candidateId }),
            ...(filters?.fullName && { full_name: filters.fullName }),
            ...(filters?.gender && { gender: filters.gender }),
            ...(filters?.birthDate && { birth_date: filters.birthDate }),
            ...(filters?.residence && { residence: filters.residence }),
            ...(filters?.adherence && { adherence: filters.adherence }),
            ...(filters?.adherencePercentage && { adherence_percentage: filters.adherencePercentage })
        }

        if (!filters || (!filters.page && !filters.limit)) {
            const rows = await this.prisma.resume.findMany({ where });
            if (rows.length === 0) return [];
            return Promise.all(rows.map((r) => this.attachLinks(r)));
        }

        const { page, limit, order } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [resumes, total] = await Promise.all([
            this.prisma.resume.findMany({
                where,
                orderBy: {
                    uploaded_at: order,
                },
                skip,
                take
            }),
            this.prisma.resume.count({ where }),
        ]);

        const withUrls = resumes.length
            ? await Promise.all(resumes.map((r) => this.attachLinks(r)))
            : [];

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(withUrls, meta);
    }

    async findListForScreen(
        req: RequestExpress & { user: CurrentUser },
        filters: ResumeUiListScreenFiltersDto
    ): Promise<PaginatedResponse<ResumeUiListItem> | ResumeUiListItem[]> {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        const where = {
            status: filters.status,
            ...(isAdmin
                ? {}
                : {
                    OR: [
                        { job: { is: { visibility: Visibility.PUBLICA } } },
                        { job_id: null },
                    ],
                }),
        }

        if (!filters || (!filters.page && !filters.limit)) {
            const rows = await this.prisma.resume.findMany({
                where,
                select: RESUME_UI_SELECT,
                orderBy: { uploaded_at: 'desc' },
            });
            return rows.map(this.toUiItem);
        }

        const { page, limit, order } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [rows, total] = await Promise.all([
            this.prisma.resume.findMany({
                where,
                select: RESUME_UI_SELECT,
                orderBy: { uploaded_at: order },
                skip,
                take,
            }),
            this.prisma.resume.count({ where }),
        ]);

        const items = rows.map(this.toUiItem);
        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(items, meta);
    }

    async findOne(id: string): Promise<ResumeWithUrls> {
        const resume = await this.prisma.resume.findUnique({
            where: { id },
            include: {
                experiences: true,
                educations: true
            }
        });

        if (!resume) throw new NotFoundException("Currículo não encontrado.");

        const resumeWithUrls = await this.attachLinks(resume);

        return resumeWithUrls;
    }

    async uploadStandaloneResume(
        req: RequestExpress & { user: CurrentUser },
        dto: ResumeInformationsDto,
        file: Express.Multer.File
    ) {
        if (!file) throw new BadRequestException('Arquivo é obrigatório.');

        const resumeId = randomUUID();

        const { key, etag } = await this.s3.uploadBufferMinio({
            buffer: file.buffer,
            contentType: file.mimetype,
            folder: 'resumes',
            originalFileName: file.originalname,
            keyPrefix: ['standalone', req.user.id, resumeId],
            group: 'document',
        });

        try {
            const resume = await this.prisma.resume.create({
                data: {
                    id: resumeId,
                    full_name: dto.fullName,
                    gender: dto.gender,
                    birth_date: dto.birthDate,
                    residence: dto.residence,
                    status: ResumeStatus.VALIDO,
                    experiences: {
                        create: dto.experiences?.map(e => ({
                            title: e.title,
                            company: e.company,
                            start_date: e.startDate,
                            end_date: e.endDate,
                            description: e.description
                        }))
                    },
                    educations: {
                        create: dto.educations.map(e => ({
                            program: e.program,
                            institution: e.institution,
                            start_date: e.startDate,
                            end_date: e.endDate
                        }))
                    },
                    original_name: file.originalname,
                    file_name: key.split('/').pop()!,
                    mime_type: file.mimetype,
                    size: file.size,
                    path: key,
                    uploaded_by_id: req.user.id,
                    job_id: null,
                },
            });

            const logDto: CreateAuditLogDto = {
                action: Action.CURRICULO_CRIADO,
                message: Message.CURRICULO_CRIADO(resume.full_name),
                userId: req.user.id,
                entityType: EntityType.CURRICULO,
                entityId: resume.id,
                data: { resume_id: resume.id, path: key }
            }

            await this.log.createLog(logDto);

            return created("Currículo enviado com sucesso!", { key, etag, resumeId: resume.id });
        } catch (error) {
            await this.s3.deleteObjectMinio(key).catch(() => { });
            throw handleError(error);
        }
    }

    async uploadResume(
        jobId: string,
        req: RequestExpress & { user: CurrentUser },
        dto: ResumeInformationsDto,
        file: Express.Multer.File
    ) {
        if (!file) throw new BadRequestException('Arquivo é obrigatório.');

        const job = await this.prisma.job.findUnique({ where: { id: jobId }, select: { id: true } });
        if (!job) throw new NotFoundException('Vaga não encontrada.');

        const resumeId = randomUUID();

        const { key, etag } = await this.s3.uploadBufferMinio({
            buffer: file.buffer,
            contentType: file.mimetype,
            folder: 'resumes',
            originalFileName: file.originalname,
            keyPrefix: ['jobs', jobId, resumeId],
            group: 'document',
        });

        try {
            const resume = await this.prisma.resume.create({
                data: {
                    id: resumeId,
                    full_name: dto.fullName,
                    gender: dto.gender,
                    birth_date: dto.birthDate,
                    residence: dto.residence,
                    status: ResumeStatus.VALIDO,
                    experiences: {
                        create: dto.experiences?.map(e => ({
                            title: e.title,
                            company: e.company,
                            start_date: e.startDate,
                            end_date: e.endDate,
                            description: e.description
                        }))
                    },
                    educations: {
                        create: dto.educations.map(e => ({
                            program: e.program,
                            institution: e.institution,
                            start_date: e.startDate,
                            end_date: e.endDate
                        }))
                    },
                    original_name: file.originalname,
                    file_name: key.split('/').pop()!,
                    mime_type: file.mimetype,
                    size: file.size,
                    path: key,
                    uploaded_by_id: req.user.id,
                    job_id: jobId,
                },
            });

            const logDto: CreateAuditLogDto = {
                action: Action.CURRICULO_CRIADO,
                message: Message.CURRICULO_CRIADO(resume.full_name),
                userId: req.user.id,
                entityType: EntityType.CURRICULO,
                entityId: resume.id,
                data: { resume_id: resume.id, path: key }
            }

            await this.log.createLog(logDto);
 
            return created("Currículo enviado com sucesso!", { key, etag, resumeId: resume.id });
        } catch (error) {
            await this.s3.deleteObjectMinio(key).catch(() => { });
            throw handleError(error);
        }
    }

    async updateResume(
        id: string,
        req: RequestExpress & { user: CurrentUser },
        dto: UpdateResumeInformationsDto,
        file?: Express.Multer.File
    ) {
        const current = await this.findOne(id);

        forbidWhen({
            message: 'Você não possui permissão para atualizar este currículo.',
            when: (
                current.uploaded_by_id !== req.user.id ||
                !req.user.roles.includes(Role.ADMIN)
            ),
        });

        const dtoData = this.buildResumeUpdateData(dto);

        const fileData = file ? await this.uploadResumeFile(id, file) : undefined;

        const hasData = Object.keys(dtoData).length > 0;
        const hasFile = !!fileData;
        const replaceExp = dto.experiences !== undefined;
        const replaceEdu = dto.educations !== undefined;

        if (!hasData && !hasFile && !replaceExp && !replaceEdu) {
            return current;
        }

        return this.prisma.$transaction(async (tx) => {
            if (hasData || hasFile) {
                await tx.resume.update({
                    where: { id },
                    data: {
                        ...dtoData,
                        ...(fileData ?? {}),
                    },
                });
            }

            if (replaceExp) {
                await this.replaceExperiences(tx, id, dto.experiences!);
            }

            if (replaceEdu) {
                await this.replaceEducations(tx, id, dto.educations!);
            }

            return updated("Currículo atualizado com sucesso!", { id });
        });
    }

    async invalidateResume(id: string, req: RequestExpress & { user: CurrentUser }): Promise<ApiSuccess<{ id: string }>> {
        const target = await this.findOne(id);

        forbidWhen({
            message: 'Você não possui permissão para invalidar este currículo.',
            when: (
                target.uploaded_by_id !== req.user.id ||
                !req.user.roles.includes(Role.ADMIN)
            ),
        });

        await this.prisma.$transaction(async (tx) => {
            await tx.resume.update({ where: { id }, data: { status: ResumeStatus.INVALIDO } })
        })

        return updated("Currículo invalidado com sucesso!", { id })
    }

    async deleteResume(id: string, req: RequestExpress & { user: CurrentUser }): Promise<ApiSuccess<{ id: string }>> {
        const target = await this.findOne(id);

        forbidWhen({
            message: 'Você não possui permissão para deletar este currículo.',
            when: (
                target.uploaded_by_id !== req.user.id ||
                !req.user.roles.includes(Role.ADMIN)
            ),
        });

        const key = target.path;

        await this.prisma.$transaction(async (tx) => {
            await tx.resume.delete({ where: { id } })
        });

        try {
            await this.s3.deleteObjectMinio(key);
        } catch (error) {
            console.warn(
                `Falha ao remover objeto MinIO`,
                { key, resumeId: id, error }
            );
        }

        return deleted('Currículo removido com sucesso!', { id });
    }

    async createReviewNote(
        id: string,
        req: RequestExpress & { user: CurrentUser },
        dto: CreateReviewNoteDto
    ): Promise<Resume> {
        await this.findOne(id);

        try {
            const now = new Date();

            return await this.prisma.resume.update({
                where: { id },
                data: {
                    review_note: dto.reviewNote,
                    reviewed_at: now,
                    reviewed_by_id: req.user.id
                }
            });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async updateReviewNotes(id: string, dto: UpdateReviewNoteDto): Promise<Resume> {
        await this.findOne(id);

        try {
            return await this.prisma.resume.update({
                where: { id },
                data: {
                    review_note: dto.reviewNote
                }
            });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async deleteReviewNote(id: string) {
        await this.findOne(id);

        try {
            await this.prisma.resume.update({
                where: { id },
                data: {
                    review_note: null,
                    reviewed_at: null,
                    reviewed_by_id: null,
                },
            });

            return deleted("Review note removido com sucesso!", { id })
        }
        catch (error) {
            throw handleError(error);
        }
    }

    private buildResumeUpdateData(dto: UpdateResumeInformationsDto) {
        return {
            ...(dto.fullName !== undefined && { full_name: dto.fullName }),
            ...(dto.gender !== undefined && { gender: dto.gender }),
            ...(dto.birthDate !== undefined && { birth_date: dto.birthDate }),
            ...(dto.residence !== undefined && { residence: dto.residence }),
        };
    }

    private async uploadResumeFile(
        resumeId: string,
        file: Express.Multer.File
    ) {
        const keyPrefix = [resumeId];
        const { key, etag } = await this.s3.uploadBufferMinio({
            buffer: file.buffer,
            contentType: file.mimetype,
            folder: 'resumes',
            originalFileName: file.originalname,
            keyPrefix,
            group: 'document',
        });

        const fileName = key.split('/').pop() ?? file.originalname.replace(/\s+/g, '_');

        return {
            original_name: file.originalname,
            file_name: fileName,
            mime_type: file.mimetype,
            size: file.size,
            path: key,
        };
    }

    private async replaceExperiences(
        tx: PrismaTx,
        resumeId: string,
        experiences: ResumeExperiencesDto[]
    ): Promise<void> {
        await tx.resumeExperience.deleteMany({ where: { resume_id: resumeId } });
        if (experiences.length === 0) return;

        const rows = experiences.map((e) => ({
            resume_id: resumeId,
            title: e.title,
            company: e.company,
            start_date: e.startDate,
            end_date: e.endDate ?? null,
            description: e.description ?? null,
        }));

        for (let i = 0; i < rows.length; i += BATCH_SIZE) {
            await tx.resumeExperience.createMany({ data: rows.slice(i, i + BATCH_SIZE) });
        }
    }

    private async replaceEducations(
        tx: PrismaTx,
        resumeId: string,
        educations: ResumeEducationsDto[]
    ): Promise<void> {
        await tx.resumeEducation.deleteMany({ where: { resume_id: resumeId } });
        if (educations.length === 0) return;

        const rows = educations.map((ed) => ({
            resume_id: resumeId,
            program: ed.program,
            institution: ed.institution,
            start_date: ed.startDate ?? null,
            end_date: ed.endDate ?? null,
        }));

        for (let i = 0; i < rows.length; i += BATCH_SIZE) {
            await tx.resumeEducation.createMany({ data: rows.slice(i, i + BATCH_SIZE) });
        }
    }

    private async attachLinks(resume: Resume) {
        const expiresIn = 600;

        const download = await this.s3.presignDownloadMinio({
            key: resume.path,
            fileName: resume.file_name,
            contentType: resume.mime_type,
            asAttachment: true,
            expiresIn,
        });

        const canViewInline = this.s3.canInline(resume.mime_type);
        const view = canViewInline
            ? await this.s3.presignDownloadMinio({
                key: resume.path,
                fileName: resume.file_name,
                contentType: resume.mime_type,
                asAttachment: false,
                expiresIn,
            })
            : undefined;

        return {
            ...resume,
            ...(view && { viewUrl: view.url, viewExpiresAt: view.expiresAt }),
            downloadUrl: download.url,
            downloadExpiresAt: download.expiresAt,
        };
    }

    private toUiItem = (r: ResumeUiRow): ResumeUiListItem => {
        const exp = r.experiences?.[0];
        const edu = r.educations?.[0];
        return {
            id: r.id,
            fullName: r.full_name,
            gender: r.gender,
            age: this.calcAge(r.birth_date),
            lastExperienceTitle: exp?.title ?? null,
            lastEducationProgram: edu?.program ?? null,
            lastEducationInstitution: edu?.institution ?? null,
        };
    };

    private calcAge(date: Date): number {
        const d = new Date(date);
        const now = new Date();
        let age = now.getFullYear() - d.getFullYear();
        const m = now.getMonth() - d.getMonth();
        if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
        return Math.max(age, 0);
    }
}
