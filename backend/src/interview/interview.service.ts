import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { InterviewFiltersDto } from './dtos/interview-filters.dto';
import { ScheduleInterviewDto } from './dtos/schedule-interview.dto';
import { UpdateInterviewDto } from './dtos/update-interview.dto';
import { S3Service } from 'src/s3/s3.service';
import { Request as RequestExpress } from 'express';
import { CurrentUser } from 'src/common/interfaces/user.interface';
import { PaginationService } from 'src/common/services/pagination.service';
import { Role } from 'src/common/consts/role.const';
import { EntityType, Interview, InterviewFeedback, InterviewFinalRecommendation, InterviewRecord, InterviewSummary, InterviewTranscription, InterviewVoiceAnalysis, Prisma, SegmentSpeaker, Visibility } from 'generated/prisma';
import { PaginatedResponse } from 'src/common/interfaces/pagination.interface';
import { combineLocalDateAndTime } from 'src/common/utils/datetime';
import { handleError } from 'src/common/utils/handle-error';
import { CreateInterviewFeedbackDto } from './dtos/create-interview-feedback.dto';
import { UpdateInterviewFeedbackDto } from './dtos/update-interview-feedback.dto';
import { CreateInterviewTranscriptionDto } from './dtos/create-interview-transcription.dto';
import { InterviewRecordFiltersDto } from './dtos/interview-record-filters.dto';
import { InterviewTranscriptionFiltersDto } from './dtos/interview-transcription-filters.dto';
import { CreateInterviewSummaryDto } from './dtos/create-interview-summary.dto';
import { UpdateInterviewSummaryDto } from './dtos/update-interview-summary.dto';
import { CreateInterviewVoiceAnalysisDto } from './dtos/create-interview-voice-analysis.dto';
import { instanceToPlain } from 'class-transformer';
import { InterviewVoiceAnalysisFiltersDto } from './dtos/interview-voice-analysis-filters.dto';
import { CreateInterviewFinalRecommendationDto } from './dtos/create-interview-final-recommendation.dto';
import { UpdateInterviewFinalRecommendationDto } from './dtos/update-interview-final-recommendation.dto';
import { getDayRange } from 'src/common/utils/day-range';
import { SetInterviewDecisionDto } from './dtos/set-interview-decision.dto';
import { UpdateInterviewDecisionDto } from './dtos/update-interview-decision.dto';
import { BATCH_SIZE } from 'src/common/consts/batch-size.const';
import { InterviewRecordWithUrls } from './types/interview-record-with-urls.type';
import { LogService } from 'src/log/log.service';
import { CreateAuditLogDto } from 'src/log/dtos/create-audit-log.dto';
import { Action, Message } from 'src/log/mappings/audit.mappings';
import { deleted } from 'src/common/utils/http-success';

@Injectable()
export class InterviewService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly s3: S3Service,
        private readonly log: LogService
    ) { }

    async findAll(
        req: RequestExpress & { user: CurrentUser },
        filters?: InterviewFiltersDto
    ): Promise<PaginatedResponse<Interview> | Interview[]> {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        const range = getDayRange(filters?.scheduledAt, 'local');

        const where = {
            ...(!isAdmin ? { job: { is: { visibility: Visibility.PUBLICA } } } : {}),
            ...(filters?.interviewerId && { interviewer_id: filters.interviewerId }),
            ...(filters?.candidateId && { candidate_id: filters.candidateId }),
            ...(filters?.jobId && { job_id: filters.jobId }),
            ...(range && {
                starts_at: { gte: range.dayStart, lt: range.dayEnd },
                ends_at: { gte: range.dayStart, lt: range.dayEnd },
            }),
            ...(filters?.decisionStatus && { decision_status: filters.decisionStatus })
        };

        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.interview.findMany({ where });
        }
        const { page, limit, order } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [interviews, total] = await Promise.all([
            this.prisma.interview.findMany({
                where,
                orderBy: {
                    created_at: order,
                },
                skip,
                take
            }),
            this.prisma.interview.count({ where }),
        ]);

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(interviews, meta);
    }

    async findOne(id: string): Promise<Interview> {
        const interview = await this.prisma.interview.findUnique({
            where: { id }
        });

        if (!interview) throw new NotFoundException("Entrevista não encontrada.");

        return interview;
    }

    async scheduleInterview(req: RequestExpress & { user: CurrentUser }, dto: ScheduleInterviewDto): Promise<Interview> {
        const startsAt = this.combineLocalDateAndTimeWrapper(dto.date, dto.startTime);
        const endsAt = this.combineLocalDateAndTimeWrapper(dto.date, dto.endTime);

        if (endsAt <= startsAt) {
            throw new BadRequestException('A hora de término deve ser posterior à hora de início.');
        }

        /* 
            **To Do**
            - Validar se candidato e recrutador existem no banco ao marcar uma entrevista
            - Validar se o recrutador tem mesmo a role de recrutador 
        */

        try {
            const conflict = await this.prisma.interview.findFirst({
                where: {
                    OR: [
                        { interviewer_id: dto.interviewerId },
                        { candidate_id: dto.candidateId },
                    ],
                    AND: [
                        { starts_at: { lt: endsAt } },
                        { ends_at: { gt: startsAt } }
                    ],
                },
                select: { id: true, starts_at: true, ends_at: true },
            });

            if (conflict) {
                throw new ConflictException(
                    'Conflito de agenda: já existe uma entrevista sobreposta para este entrevistador ou candidato.'
                );
            }

            const interview = await this.prisma.interview.create({
                data: {
                    interviewer_id: dto.interviewerId,
                    candidate_id: dto.candidateId,
                    job_id: dto.jobId,
                    link: dto.link,
                    notes: dto.notes,
                    starts_at: startsAt,
                    ends_at: endsAt
                }
            });

            const logDto: CreateAuditLogDto = {
                action: Action.ENTREVISTA_AGENDADA,
                message: Message.ENTREVISTA_AGENDADA(dto.candidateId),
                userId: req.user.id,
                entityType: EntityType.ENTREVISTA,
                entityId: interview.id,
                data: { interview_id: interview.id, interviewer_id: dto.interviewerId, candidate_id: dto.candidateId }
            }

            await this.log.createLog(logDto);

            return interview;
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async updateInterview(id: string, dto: UpdateInterviewDto): Promise<Interview> {
        const current = await this.findOne(id);

        const { interviewerId, candidateId, interviewerChanged, candidateChanged } =
            this.getEffectiveParticipants(current, dto);

        const { timeChanged, startsAt, endsAt } =
            this.computeTimesIfNeeded(current, dto);

        if (this.needsConflictCheck(timeChanged, interviewerChanged, candidateChanged)) {
            await this.assertNoConflict(
                id,
                interviewerId,
                candidateId,
                startsAt ?? current.starts_at,
                endsAt ?? current.ends_at
            );
        }

        const data = this.buildUpdateData(dto, timeChanged, startsAt, endsAt);

        if (Object.keys(data).length === 0) {
            return current;
        }

        try {
            return await this.prisma.interview.update({
                where: { id },
                data,
            });
        } catch (error) {
            throw handleError(error);
        }
    }

    async setInterviewDecision(
        id: string,
        req: RequestExpress & { user: CurrentUser },
        dto: SetInterviewDecisionDto
    ): Promise<Interview> {
        const interview = await this.findOne(id);

        const { isAdmin } = this.assertCanSetDecision(interview, req.user);

        try {
            const now = new Date();
            return await this.prisma.interview.update({
                where: { id: interview.id },
                data: {
                    decision_status: dto.decisionStatus,
                    ...(isAdmin ? {} : { decision_by_id: req.user.id, decision_at: now }),
                },
            });
        } catch (error) {
            throw handleError(error);
        }
    }

    async updateInterviewDecision(
        id: string,
        req: RequestExpress & { user: CurrentUser },
        dto: UpdateInterviewDecisionDto
    ): Promise<Interview> {
        const interview = await this.findOne(id);

        const { isAdmin } = this.assertCanUpdateDecision(interview, req.user);

        try {
            const now = new Date();
            return await this.prisma.interview.update({
                where: { id: interview.id },
                data: {
                    decision_status: dto.decisionStatus,
                    ...(isAdmin ? {} : { decision_by_id: req.user.id, decision_at: now }),
                },
            });
        } catch (error) {
            throw handleError(error);
        }
    }

    async deleteInterview(id: string) {
        await this.findOne(id);

        try {
            await this.prisma.interview.delete({
                where: { id }
            });

            return deleted("Entrevista removida com sucesso!", { id })
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async findAllInterviewRecords(
        interviewId: string,
        req: RequestExpress & { user: CurrentUser },
        filters?: InterviewRecordFiltersDto
    ): Promise<PaginatedResponse<InterviewRecordWithUrls> | InterviewRecordWithUrls[]> {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        const where = {
            ...(interviewId && { interview_id: interviewId }),
            ...(!isAdmin ? {
                interview: {
                    job: { visibility: Visibility.PUBLICA }
                }
            } : {}),
            ...(filters?.mimeType && { mime_type: filters.mimeType })
        };

        if (!filters || (!filters.page && !filters.limit)) {
            const rows = await this.prisma.interviewRecord.findMany({ where });
            if (rows.length === 0) return [];
            return Promise.all(rows.map((r) => this.attachLinks(r)));
        }
        const { page, limit, order } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [interviewRecords, total] = await Promise.all([
            this.prisma.interviewRecord.findMany({
                where,
                orderBy: {
                    uploaded_at: order,
                },
                skip,
                take
            }),
            this.prisma.interviewRecord.count({ where }),
        ]);

        const withUrls = interviewRecords.length
            ? await Promise.all(interviewRecords.map((r) => this.attachLinks(r)))
            : [];

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(withUrls, meta);
    }

    async uploadInterviewRecord(
        interviewId: string,
        req: RequestExpress & { user: CurrentUser },
        file: Express.Multer.File
    ) {
        if (!file) throw new BadRequestException('Arquivo é obrigatório.');

        await this.findOne(interviewId);

        const { key, etag } = await this.s3.uploadBufferMinio({
            buffer: file.buffer,
            contentType: file.mimetype,
            folder: 'interviews',
            originalFileName: file.originalname,
            keyPrefix: [interviewId],
            group: ['video', 'audio'],
        });

        try {
            const record = await this.prisma.interviewRecord.create({
                data: {
                    original_name: file.originalname,
                    file_name: key.split('/').pop()!,
                    mime_type: file.mimetype,
                    size: file.size,
                    path: key,
                    uploaded_by_id: req.user.id,
                    interview_id: interviewId,
                },
            });

            const data = {
                key,
                etag,
                recordId: record.id
            };

            return data;
        } catch (error) {
            await this.s3.deleteObjectMinio(key).catch(() => { });
            throw handleError(error);
        }
    }

    async deleteInterviewRecord(interviewRecordId: string) {
        const interviewRecord = await this.prisma.interviewRecord.findUnique({
            where: { id: interviewRecordId }
        });

        if (!interviewRecord) throw new NotFoundException("Gravação da entrevista não encontrada.");

        const key = interviewRecord.path;

        try {
            await this.s3.deleteObjectMinio(key);

            await this.prisma.interviewRecord.delete({
                where: { id: interviewRecord.id }
            });

            return deleted("Gravação da entrevista removida com sucesso!", { interviewRecordId })
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async findInterviewFeedback(
        interviewId: string,
        req: RequestExpress & { user: CurrentUser }
    ): Promise<InterviewFeedback> {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        const interview = await this.prisma.interview.findUnique({
            where: {
                id: interviewId,
                ...(!isAdmin ? {
                    job: { visibility: Visibility.PUBLICA }
                } : {})
            },
            include: {
                interviewFeedback: true
            }
        });

        if (!interview?.interviewFeedback) {
            throw new NotFoundException('Feedback da entrevista não encontrado.');
        }

        return interview.interviewFeedback;
    }

    async createInterviewFeedback(
        interviewId: string,
        req: RequestExpress & { user: CurrentUser },
        dto: CreateInterviewFeedbackDto
    ): Promise<InterviewFeedback> {
        await this.findOne(interviewId);

        try {
            return await this.prisma.interviewFeedback.create({
                data: {
                    content: dto.content,
                    author_id: req.user.id,
                    interview_id: interviewId
                }
            })
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async updateInterviewFeedback(
        interviewFeedbackId: string,
        dto: UpdateInterviewFeedbackDto
    ): Promise<InterviewFeedback> {
        const interviewFeedback = await this.prisma.interviewFeedback.findUnique({
            where: { id: interviewFeedbackId }
        });

        if (!interviewFeedback) throw new NotFoundException("Feedback da entrevista não encontrado.");

        try {
            return await this.prisma.interviewFeedback.update({
                where: { id: interviewFeedback.id },
                data: dto
            });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async deleteInterviewFeedback(interviewFeedbackId: string) {
        const interviewFeedback = await this.prisma.interviewFeedback.findUnique({
            where: { id: interviewFeedbackId }
        });

        if (!interviewFeedback) throw new NotFoundException("Feedback da entrevista não encontrado.");

        try {
            await this.prisma.interviewFeedback.delete({
                where: { id: interviewFeedback.id }
            });

            return deleted("Feedback da entrevista removido com sucesso!", { interviewFeedbackId })
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async findAllInterviewTranscriptions(
        interviewId: string,
        req: RequestExpress & { user: CurrentUser },
        filters?: InterviewTranscriptionFiltersDto
    ) {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        const where = {
            ...(interviewId && { interview_id: interviewId }),
            ...(!isAdmin ? {
                interview: {
                    job: { visibility: Visibility.PUBLICA }
                }
            } : {}),
        };

        const segmentsInclude = filters?.speaker
            ? { where: { speaker: filters.speaker as SegmentSpeaker } }
            : true;

        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.interviewTranscription.findMany({ where, include: { segments: segmentsInclude } });
        }
        const { page, limit, order } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [interviewTranscriptions, total] = await Promise.all([
            this.prisma.interviewTranscription.findMany({
                where,
                include: {
                    segments: segmentsInclude
                },
                orderBy: {
                    generated_at: order,
                },
                skip,
                take
            }),
            this.prisma.interviewTranscription.count({ where }),
        ]);

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(interviewTranscriptions, meta);
    }

    async createInterviewTranscription(
        interviewId: string,
        dto: CreateInterviewTranscriptionDto,
    ) {
        await this.findOne(interviewId);

        return this.prisma.$transaction(async (tx) => {
            const transcription = await tx.interviewTranscription.upsert({
                where: { interview_id: interviewId },
                create: { interview_id: interviewId },
                update: { generated_at: new Date() },
                select: { id: true, interview_id: true, generated_at: true },
            });

            await tx.interviewTranscriptionSegment.deleteMany({
                where: { interview_transcription_id: transcription.id },
            });

            const rows = dto.segments.map((s) => ({
                interview_transcription_id: transcription.id,
                start_ms: s.startMs,
                end_ms: s.endMs,
                speaker: s.speaker,
                text: s.text,
            }));

            for (let i = 0; i < rows.length; i += BATCH_SIZE) {
                const chunk = rows.slice(i, i + BATCH_SIZE);
                await tx.interviewTranscriptionSegment.createMany({
                    data: chunk,
                });
            }

            return tx.interviewTranscription.findUnique({
                where: { id: transcription.id },
                include: {
                    segments: { orderBy: { start_ms: 'asc' } },
                },
            });
        });
    }

    /* async updateInterviewTranscription(
        interviewTranscriptionId: string,
        dto: UpdateInterviewTranscriptionDto
    ): Promise<InterviewTranscription> {
        const interviewTranscription = await this.prisma.interviewTranscription.findUnique({
            where: { id: interviewTranscriptionId }
        });

        if (!interviewTranscription) throw new NotFoundException("Transcrição da entrevista não encontrada.")

        try {
            return await this.prisma.interviewTranscription.update({
                where: { id: interviewTranscription.id },
                data: 
            });
        }
        catch (error) {
            throw handleError(error);
        }
    } */

    async deleteInterviewTranscription(interviewTranscriptionId: string) {
        const interviewTranscription = await this.prisma.interviewTranscription.findUnique({
            where: { id: interviewTranscriptionId }
        });

        if (!interviewTranscription) throw new NotFoundException("Transcrição da entrevista não encontrada.")

        try {
            await this.prisma.interviewTranscription.delete({
                where: { id: interviewTranscription.id }
            });

            return deleted("Transcrição da entrevista removida com sucesso!", { interviewTranscriptionId });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async findInterviewSummary(
        interviewId: string,
        req: RequestExpress & { user: CurrentUser }
    ): Promise<InterviewSummary> {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        const interview = await this.prisma.interview.findUnique({
            where: {
                id: interviewId,
                ...(!isAdmin ? {
                    job: { visibility: Visibility.PUBLICA }
                } : {})
            },
            include: {
                interviewSummary: true
            }
        });

        if (!interview?.interviewSummary) {
            throw new NotFoundException('Resumo da entrevista não encontrado.');
        }

        return interview.interviewSummary;
    }

    async createInterviewSummary(
        interviewId: string,
        dto: CreateInterviewSummaryDto
    ): Promise<InterviewSummary> {
        await this.findOne(interviewId);

        try {
            return await this.prisma.interviewSummary.create({
                data: {
                    strengths: dto.strengths,
                    weaknesses: dto.weaknesses,
                    interview_id: interviewId
                }
            })
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async updateInterviewSummary(
        interviewSummaryId: string,
        dto: UpdateInterviewSummaryDto
    ): Promise<InterviewSummary> {
        const interviewSummary = await this.prisma.interviewSummary.findUnique({
            where: { id: interviewSummaryId }
        });

        if (!interviewSummary) throw new NotFoundException("Resumo da entrevista não encontrado.");

        try {
            return await this.prisma.interviewSummary.update({
                where: { id: interviewSummary.id },
                data: dto
            });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async deleteInterviewSummary(interviewSummaryId: string) {
        const interviewSummary = await this.prisma.interviewSummary.findUnique({
            where: { id: interviewSummaryId }
        });

        if (!interviewSummary) throw new NotFoundException("Resumo da entrevista não encontrado.");

        try {
            await this.prisma.interviewSummary.delete({
                where: { id: interviewSummary.id }
            });

            return deleted("Resumo da entrevista removido com sucesso!", { interviewSummaryId });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async findAllInterviewVoiceAnalysis(
        interviewId: string,
        req: RequestExpress & { user: CurrentUser },
        filters?: InterviewVoiceAnalysisFiltersDto
    ): Promise<PaginatedResponse<InterviewVoiceAnalysis> | InterviewVoiceAnalysis[]> {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        const where = {
            ...(interviewId && { interview_id: interviewId }),
            ...(!isAdmin ? {
                interview: {
                    job: { visibility: Visibility.PUBLICA }
                }
            } : {})
        };

        if (!filters || (!filters.page && !filters.limit)) {
            return await this.prisma.interviewVoiceAnalysis.findMany({ where });
        }
        const { page, limit, order } = PaginationService.processParams(filters);
        const { skip, take } = PaginationService.getPrismaParams(page, limit);

        const [interviewVoiceAnalysis, total] = await Promise.all([
            this.prisma.interviewVoiceAnalysis.findMany({
                where,
                orderBy: {
                    generated_at: order,
                },
                skip,
                take
            }),
            this.prisma.interviewVoiceAnalysis.count({ where }),
        ]);

        const meta = PaginationService.calculateMeta(page, limit, total);
        return PaginationService.createPaginatedResponse(interviewVoiceAnalysis, meta);
    }

    async createInterviewVoiceAnalysis(
        interviewId: string,
        dto: CreateInterviewVoiceAnalysisDto
    ): Promise<InterviewVoiceAnalysis> {
        await this.findOne(interviewId);

        try {
            const analysisJson = instanceToPlain(dto.analysisJson) as Prisma.InputJsonValue;

            return await this.prisma.interviewVoiceAnalysis.create({
                data: {
                    analysis_json: analysisJson,
                    summary: dto.summary,
                    interview_id: interviewId
                }
            })
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async deleteInterviewVoiceAnalysis(interviewVoiceAnalysisId: string) {
        const interviewVoiceAnalysis = await this.prisma.interviewVoiceAnalysis.findUnique({
            where: { id: interviewVoiceAnalysisId }
        });

        if (!interviewVoiceAnalysis) throw new NotFoundException("Análise de voz da entrevista não encontrada.");

        try {
            await this.prisma.interviewVoiceAnalysis.delete({
                where: { id: interviewVoiceAnalysis.id }
            });

            return deleted("Análise de voz da entrevista removida com sucesso!", { interviewVoiceAnalysisId });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async findInterviewFinalRecommendation(
        interviewId: string,
        req: RequestExpress & { user: CurrentUser }
    ): Promise<InterviewFinalRecommendation> {
        const isAdmin = req.user.roles.includes(Role.ADMIN);

        const interview = await this.prisma.interview.findUnique({
            where: {
                id: interviewId,
                ...(!isAdmin ? {
                    job: { visibility: Visibility.PUBLICA }
                } : {})
            },
            include: {
                interviewFinalRecommendation: true
            }
        });

        if (!interview?.interviewFinalRecommendation) {
            throw new NotFoundException('Relatório final de recomendação não encontrado.');
        }

        return interview.interviewFinalRecommendation;
    }

    async createInterviewFinalRecommendation(
        interviewId: string,
        dto: CreateInterviewFinalRecommendationDto
    ): Promise<InterviewFinalRecommendation> {
        await this.findOne(interviewId);

        try {
            return await this.prisma.interviewFinalRecommendation.create({
                data: {
                    recommendation: dto.recommendation,
                    justification: dto.justification,
                    interview_id: interviewId
                }
            })
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async updateInterviewFinalRecommendation(
        interviewFinalRecommendationId: string,
        dto: UpdateInterviewFinalRecommendationDto
    ): Promise<InterviewFinalRecommendation> {
        const interviewFinalRecommendation = await this.prisma.interviewFinalRecommendation.findUnique({
            where: { id: interviewFinalRecommendationId }
        });

        if (!interviewFinalRecommendation) throw new NotFoundException("Relatório final de recomendação não encontrado.");

        try {
            return await this.prisma.interviewFinalRecommendation.update({
                where: { id: interviewFinalRecommendation.id },
                data: dto
            });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    async deleteInterviewFinalRecommendation(
        interviewFinalRecommendationId: string
    ) {
        const interviewFinalRecommendation = await this.prisma.interviewFinalRecommendation.findUnique({
            where: { id: interviewFinalRecommendationId }
        });

        if (!interviewFinalRecommendation) throw new NotFoundException("Relatório final de recomendação não encontrado.");

        try {
            await this.prisma.interviewFinalRecommendation.delete({
                where: { id: interviewFinalRecommendation.id }
            });

            return deleted("Relatório final de recomendação removido com sucesso!", { interviewFinalRecommendationId });
        }
        catch (error) {
            throw handleError(error);
        }
    }

    private timeOnly(date: Date): Date {
        return new Date(1970, 0, 1, date.getHours(), date.getMinutes(), date.getSeconds(), 0);
    }

    private combineLocalDateAndTimeWrapper(date: Date, time: Date): Date {
        return combineLocalDateAndTime(date, time, 'local');
    }

    private getEffectiveParticipants(
        current: Interview,
        dto: UpdateInterviewDto
    ) {
        const interviewerId = dto.interviewerId ?? current.interviewer_id;
        const candidateId = dto.candidateId ?? current.candidate_id;

        const interviewerChanged = dto.interviewerId !== undefined && dto.interviewerId !== current.interviewer_id;
        const candidateChanged = dto.candidateId !== undefined && dto.candidateId !== current.candidate_id;

        return { interviewerId, candidateId, interviewerChanged, candidateChanged };
    }

    private computeTimesIfNeeded(
        current: Interview,
        dto: UpdateInterviewDto
    ): { timeChanged: boolean; startsAt?: Date; endsAt?: Date } {
        const timeChanged = dto.date !== undefined || dto.startTime !== undefined || dto.endTime !== undefined;
        if (!timeChanged) return { timeChanged };

        const baseDate = dto.date
            ?? new Date(current.starts_at.getFullYear(), current.starts_at.getMonth(), current.starts_at.getDate(), 0, 0, 0, 0);

        const currentStartTime = this.timeOnly(current.starts_at);
        const currentEndTime = this.timeOnly(current.ends_at);

        const startTimeDate = dto.startTime ?? currentStartTime;
        const endTimeDate = dto.endTime ?? currentEndTime;

        const startsAt = this.combineLocalDateAndTimeWrapper(baseDate, startTimeDate);
        const endsAt = this.combineLocalDateAndTimeWrapper(baseDate, endTimeDate);

        if (endsAt <= startsAt) {
            throw new BadRequestException('A hora de término deve ser posterior à hora de início.');
        }

        return { timeChanged, startsAt, endsAt };
    }

    private needsConflictCheck(
        timeChanged: boolean,
        interviewerChanged: boolean,
        candidateChanged: boolean
    ) {
        return timeChanged || interviewerChanged || candidateChanged;
    }

    private async assertNoConflict(
        id: string,
        interviewerId: string,
        candidateId: string,
        startsAt: Date,
        endsAt: Date
    ): Promise<void> {
        try {
            const conflict = await this.prisma.interview.findFirst({
                where: {
                    id: { not: id },
                    OR: [
                        { interviewer_id: interviewerId },
                        { candidate_id: candidateId },
                    ],
                    AND: [
                        { starts_at: { lt: endsAt } },
                        { ends_at: { gt: startsAt } },
                    ],
                },
                select: { id: true },
            });

            if (conflict) {
                throw new ConflictException('Conflito de agenda: já existe uma entrevista sobreposta para este entrevistador ou candidato.');
            }
        } catch (error) {
            throw handleError(error);
        }
    }

    private buildUpdateData(
        dto: UpdateInterviewDto,
        timeChanged: boolean,
        startsAt?: Date,
        endsAt?: Date
    ): Prisma.InterviewUpdateInput {
        const data: Prisma.InterviewUpdateInput = {
            ...(dto.interviewerId !== undefined && { interviewer_id: dto.interviewerId }),
            ...(dto.candidateId !== undefined && { candidate_id: dto.candidateId }),
            ...(dto.jobId !== undefined && { job_id: dto.jobId }),
            ...(dto.link !== undefined && { link: dto.link }),
            ...(dto.notes !== undefined && { notes: dto.notes }),
            ...(timeChanged && startsAt && endsAt && { starts_at: startsAt, ends_at: endsAt }),
        };
        return data;
    }

    private assertCanSetDecision(
        interview: Pick<Interview, 'interviewer_id' | 'decision_status' | 'decision_by_id' | 'decision_at'>,
        user: CurrentUser,
    ): { isAdmin: boolean; isInterviewer: boolean } {
        const isAdmin = user.roles?.includes(Role.ADMIN) ?? false;
        const isInterviewer = interview.interviewer_id === user.id;

        if (!isAdmin && !isInterviewer) {
            throw new ForbiddenException(
                'Somente o entrevistador responsável ou um administrador podem definir a decisão desta entrevista.',
            );
        }
        if (
            interview.decision_status != null ||
            interview.decision_by_id != null ||
            interview.decision_at != null
        ) {
            throw new ConflictException('Esta entrevista já possui uma decisão. Use o endpoint de atualização.');
        }
        return { isAdmin, isInterviewer };
    }

    private assertCanUpdateDecision(
        interview: Pick<Interview, 'interviewer_id' | 'decision_status' | 'decision_by_id' | 'decision_at'>,
        user: CurrentUser,
    ): { isAdmin: boolean; isInterviewer: boolean } {
        const isAdmin = user.roles?.includes(Role.ADMIN) ?? false;
        const isInterviewer = interview.interviewer_id === user.id;

        if (!isAdmin && !isInterviewer) {
            throw new ForbiddenException(
                'Somente o entrevistador responsável ou um administrador podem atualizar a decisão desta entrevista.',
            );
        }
        if (
            interview.decision_status == null &&
            interview.decision_by_id == null &&
            interview.decision_at == null
        ) {
            throw new ConflictException('Ainda não há decisão para atualizar. Use o endpoint de definição.');
        }
        return { isAdmin, isInterviewer };
    }

    private async attachLinks(interviewRecord: InterviewRecord) {
        const expiresIn = 600;

        const download = await this.s3.presignDownloadMinio({
            key: interviewRecord.path,
            fileName: interviewRecord.file_name,
            contentType: interviewRecord.mime_type,
            asAttachment: true,
            expiresIn,
        });

        const canViewInline = this.s3.canInline(interviewRecord.mime_type);
        const view = canViewInline
            ? await this.s3.presignDownloadMinio({
                key: interviewRecord.path,
                fileName: interviewRecord.file_name,
                contentType: interviewRecord.mime_type,
                asAttachment: false,
                expiresIn,
            })
            : undefined;

        return {
            ...interviewRecord,
            ...(view && { viewUrl: view.url, viewExpiresAt: view.expiresAt }),
            downloadUrl: download.url,
            downloadExpiresAt: download.expiresAt,
        };
    }
}
