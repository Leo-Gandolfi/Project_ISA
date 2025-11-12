import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Request, UploadedFile, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from '@nestjs/common';
import { InterviewService } from './interview.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiParam } from '@nestjs/swagger';
import { InterviewFiltersDto } from './dtos/interview-filters.dto';
import { Request as RequestExpress } from 'express';
import { CurrentUser } from 'src/common/interfaces/user.interface';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { ScheduleInterviewDto } from './dtos/schedule-interview.dto';
import { UpdateInterviewDto } from './dtos/update-interview.dto';
import { CreateInterviewFeedbackDto } from './dtos/create-interview-feedback.dto';
import { UpdateInterviewFeedbackDto } from './dtos/update-interview-feedback.dto';
import { CreateInterviewTranscriptionDto } from './dtos/create-interview-transcription.dto';
import { UpdateInterviewTranscriptionDto } from './dtos/update-interview-transcription.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { InterviewRecordFiltersDto } from './dtos/interview-record-filters.dto';
import { InterviewTranscriptionFiltersDto } from './dtos/interview-transcription-filters.dto';
import { CreateInterviewSummaryDto } from './dtos/create-interview-summary.dto';
import { UpdateInterviewSummaryDto } from './dtos/update-interview-summary.dto';
import { CreateInterviewVoiceAnalysisDto } from './dtos/create-interview-voice-analysis.dto';
import { InterviewVoiceAnalysisFiltersDto } from './dtos/interview-voice-analysis-filters.dto';
import { CreateInterviewFinalRecommendationDto } from './dtos/create-interview-final-recommendation.dto';
import { SetInterviewDecisionDto } from './dtos/set-interview-decision.dto';
import { UpdateInterviewDecisionDto } from './dtos/update-interview-decision.dto';


@ApiBearerAuth('Bearer')
@UseGuards(AuthGuard)
@Controller('api')
export class InterviewController {
    constructor(
        private readonly interviewService: InterviewService
    ) { }

    @Get('interviews')
    @ApiOperation({ summary: "List interviews with optional pagination and filtering" })
    async getAll(
        @Request() req: RequestExpress & { user: CurrentUser },
        @Query(new ValidationPipe({ transform: true, whitelist: true })) filters?: InterviewFiltersDto
    ) {
        return await this.interviewService.findAll(req, filters);
    }

    @Get('interviews/:id')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Retrieve interview by ID" })
    async getOne(@Param('id') id: string) {
        return await this.interviewService.findOne(id);
    }

    @Post('interviews')
    @ApiOperation({ summary: "Schedule interview" })
    async create(@Request() req: RequestExpress & { user: CurrentUser }, @Body(new ValidationPipe({ transform: true, whitelist: true })) dto: ScheduleInterviewDto) {
        return await this.interviewService.scheduleInterview(req, dto);
    }

    @Patch('interviews/:id')
    @ApiOperation({ summary: "Update interview" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async update(@Param('id') id: string, @Body(new ValidationPipe({ transform: true, whitelist: true })) dto: UpdateInterviewDto) {
        return await this.interviewService.updateInterview(id, dto);
    }

    @Delete('interviews/:id')
    @ApiOperation({ summary: "Delete interview" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async delete(@Param('id') id: string) {
        return await this.interviewService.deleteInterview(id);
    }

    @Post('interviews/:id/decision')
    @ApiOperation({ summary: 'Set interview decision' })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async setInterviewDecision(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser },
        @Body(ValidationPipe)
        dto: SetInterviewDecisionDto,
    ) {
        return await this.interviewService.setInterviewDecision(id, req, dto);
    }

    @Patch('interviews/:id/decision')
    @ApiOperation({ summary: 'Update interview decision' })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async updateInterviewDecision(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser },
        @Body(ValidationPipe)
        dto: UpdateInterviewDecisionDto,
    ) {
        return await this.interviewService.updateInterviewDecision(id, req, dto);
    }

    @Get('interviews/:id/interview-record')
    @ApiOperation({ summary: "List interview records with optional pagination and filtering" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async getAllInterviewRecords(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser },
        @Query() filters?: InterviewRecordFiltersDto
    ) {
        return await this.interviewService.findAllInterviewRecords(id, req, filters)
    }

    @Post('interviews/:id/interview-record')
    @ApiOperation({ summary: "Upload an interview record" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }))
    @UsePipes(
        new ValidationPipe({ transform: true, whitelist: true })
    )
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'Recording file — video: MP4/WEBM; audio: M4A/MP4, WAV, WEBM. Allowed Content-Types: video/mp4, video/webm, audio/mp4, audio/wav, audio/webm.',
                },
            },
            required: [
                'file'
            ]
        }
    })
    async uploadInterviewRecord(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser },
        @UploadedFile() file: Express.Multer.File,
    ) {
        return await this.interviewService.uploadInterviewRecord(id, req, file);
    }

    @Delete('interviews/:interviewRecordId/interview-record')
    @ApiOperation({ summary: "Delete an interview record" })
    @ApiParam({ name: 'interviewRecordId', schema: { type: 'string', format: 'uuid' } })
    async deleteInterviewRecord(@Param('interviewRecordId') interviewRecordId: string) {
        return await this.interviewService.deleteInterviewRecord(interviewRecordId);
    }

    @Get('interviews/:id/interview-feedback')
    @ApiOperation({ summary: "Retrieve interview feedback" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async getInterviewFeedback(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser },
    ) {
        return await this.interviewService.findInterviewFeedback(id, req);
    }

    @Post('interviews/:id/interview-feedback')
    @ApiOperation({ summary: "Create interview feedback" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async createInterviewFeedback(@Param('id') id: string, @Request() req: RequestExpress & { user: CurrentUser }, @Body(ValidationPipe) dto: CreateInterviewFeedbackDto) {
        return await this.interviewService.createInterviewFeedback(id, req, dto);
    }

    @Patch('interviews/:interviewFeedbackId/interview-feedback')
    @ApiOperation({ summary: "Update interview feedback" })
    @ApiParam({ name: 'interviewFeedbackId', schema: { type: 'string', format: 'uuid' } })
    async updateInterviewFeedback(@Param('interviewFeedbackId') interviewFeedbackId: string, @Body(ValidationPipe) dto: UpdateInterviewFeedbackDto) {
        return await this.interviewService.updateInterviewFeedback(interviewFeedbackId, dto);
    }

    @Delete('interviews/:interviewFeedbackId/interview-feedback')
    @ApiOperation({ summary: "Delete interview feedback" })
    @ApiParam({ name: 'interviewFeedbackId', schema: { type: 'string', format: 'uuid' } })
    async deleteInterviewFeedback(@Param('interviewFeedbackId') interviewFeedbackId: string) {
        return await this.interviewService.deleteInterviewFeedback(interviewFeedbackId);
    }

    @Get('interviews/:id/interview-transcription')
    @ApiOperation({ summary: "List interview transcriptions with optional pagination and filtering" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async getAllInterviewTranscriptions(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser },
        @Query() filters?: InterviewTranscriptionFiltersDto
    ) {
        return await this.interviewService.findAllInterviewTranscriptions(id, req, filters);
    }

    @Post('interviews/:id/interview-transcription')
    @ApiOperation({ summary: "Create interview transcription" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async createInterviewTranscription(@Param('id') id: string, @Body(ValidationPipe) dto: CreateInterviewTranscriptionDto) {
        return await this.interviewService.createInterviewTranscription(id, dto);
    }

    /* @Patch('interviews/:interviewTranscriptionId/interview-transcription')
    @ApiOperation({ summary: "Update interview transcription" })
    @ApiParam({ name: 'interviewTranscriptionId', schema: { type: 'string', format: 'uuid' } })
    async updateInterviewTranscription(@Param('interviewTranscriptionId') interviewTranscriptionId: string, @Body(ValidationPipe) dto: UpdateInterviewTranscriptionDto) {
        return await this.interviewService.updateInterviewTranscription(interviewTranscriptionId, dto);
    } */

    @Delete('interviews/:interviewTranscriptionId/interview-transcription')
    @ApiOperation({ summary: "Delete interview transcription" })
    @ApiParam({ name: 'interviewTranscriptionId', schema: { type: 'string', format: 'uuid' } })
    async deleteInterviewTranscription(@Param('interviewTranscriptionId') interviewTranscriptionId: string) {
        return await this.interviewService.deleteInterviewTranscription(interviewTranscriptionId);
    }

    @Get('interviews/:id/interview-summary')
    @ApiOperation({ summary: "Retrieve interview summary" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async getInterviewSummary(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser }
    ) {
        return await this.interviewService.findInterviewSummary(id, req);
    }

    @Post('interviews/:id/interview-summary')
    @ApiOperation({ summary: "Create interview summary" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async createInterviewSummary(@Param('id') id: string, @Body(ValidationPipe) dto: CreateInterviewSummaryDto) {
        return await this.interviewService.createInterviewSummary(id, dto);
    }

    @Patch('interviews/:interviewSummaryId/interview-summary')
    @ApiOperation({ summary: "Update interview summary" })
    @ApiParam({ name: 'interviewSummaryId', schema: { type: 'string', format: 'uuid' } })
    async updateInterviewSummary(@Param('interviewSummaryId') interviewSummaryId: string, @Body(ValidationPipe) dto: UpdateInterviewSummaryDto) {
        return await this.interviewService.updateInterviewSummary(interviewSummaryId, dto);
    }

    @Delete('interviews/:interviewSummaryId/interview-summary')
    @ApiOperation({ summary: "Delete interview summary" })
    @ApiParam({ name: 'interviewSummaryId', schema: { type: 'string', format: 'uuid' } })
    async deleteInterviewSummary(@Param('interviewSummaryId') interviewSummaryId: string) {
        return await this.interviewService.deleteInterviewSummary(interviewSummaryId);
    }

    @Get('interviews/:id/interview-voice-analysis')
    @ApiOperation({ summary: "List interview voice analyses with optional pagination and filtering" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async getAllInterviewVoiceAnalysis(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser },
        @Query() filters?: InterviewVoiceAnalysisFiltersDto
    ) {
        return await this.interviewService.findAllInterviewVoiceAnalysis(id, req, filters);
    }

    @Post('interviews/:id/interview-voice-analysis')
    @ApiOperation({ summary: "Create interview voice analysis" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async createInterviewVoiceAnalysis(
        @Param('id') id: string,
        @Body(ValidationPipe) dto: CreateInterviewVoiceAnalysisDto
    ) {
        return await this.interviewService.createInterviewVoiceAnalysis(id, dto);
    }

    @Delete('interviews/:interviewVoiceAnalysisId/interview-voice-analysis')
    @ApiOperation({ summary: "Delete interview voice analysis" })
    @ApiParam({ name: 'interviewVoiceAnalysisId', schema: { type: 'string', format: 'uuid' } })
    async deleteInterviewVoiceAnalysis(@Param('interviewVoiceAnalysisId') interviewVoiceAnalysisId: string) {
        return await this.interviewService.deleteInterviewVoiceAnalysis(interviewVoiceAnalysisId);
    }

    @Get('interviews/:id/interview-final-recommendation')
    @ApiOperation({ summary: "Retrieve final AI recommendation" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async getInterviewFinalRecommendation(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser }
    ) {
        return await this.interviewService.findInterviewFinalRecommendation(id, req);
    }

    @Post('interviews/:id/interview-final-recommendation')
    @ApiOperation({ summary: "Create final AI recommendation" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async createInterviewFinalRecommendation(
        @Param('id') id: string,
        @Body(ValidationPipe) dto: CreateInterviewFinalRecommendationDto
    ) {
        return await this.interviewService.createInterviewFinalRecommendation(id, dto);
    }

    @Patch('interviews/:interviewFinalRecommendationId/interview-final-recommendation')
    @ApiOperation({ summary: "Update final AI recommendation" })
    @ApiParam({ name: 'interviewFinalRecommendationId', schema: { type: 'string', format: 'uuid' } })
    async updateInterviewFinalRecommendation(
        @Param('interviewFinalRecommendationId') interviewFinalRecommendationId: string,
        @Body(ValidationPipe) dto: CreateInterviewFinalRecommendationDto
    ) {
        return await this.interviewService.updateInterviewFinalRecommendation(interviewFinalRecommendationId, dto);
    }

    @Delete('interviews/:interviewFinalRecommendationId/interview-final-recommendation')
    @ApiOperation({ summary: "Delete final AI recommendation" })
    @ApiParam({ name: 'interviewFinalRecommendationId', schema: { type: 'string', format: 'uuid' } })
    async deleteInterviewFinalRecommendation(
        @Param('interviewFinalRecommendationId') interviewFinalRecommendationId: string
    ) {
        return await this.interviewService.deleteInterviewFinalRecommendation(interviewFinalRecommendationId);
    }
}
