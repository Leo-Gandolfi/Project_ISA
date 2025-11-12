import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Request, UseGuards, ValidationPipe } from '@nestjs/common';
import { JobService } from './job.service';
import { JobFiltersDto } from './dtos/job-filters.dto';
import { ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { Request as RequestExpress } from 'express';
import { CurrentUser } from 'src/common/interfaces/user.interface';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateJobDto } from './dtos/create-job.dto';
import { UpdateJobDto } from './dtos/update-job.dto';
import { UpdateJobStatusDto } from './dtos/update-job-status.dto';

@ApiBearerAuth('Bearer')
@UseGuards(AuthGuard)
@Controller('api')
export class JobController {
    constructor(
        private readonly jobService: JobService
    ) { }

    @Get('jobs')
    @ApiOperation({ summary: "List jobs with optional pagination and filtering" })
    async getAll(@Request() req: RequestExpress & { user: CurrentUser }, @Query() filters?: JobFiltersDto) {
        return await this.jobService.findAll(req, filters);
    }

    @Get('jobs/:id')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Retrieve job by ID" })
    async getOne(@Param('id') id: string) {
        return await this.jobService.findOne(id);
    }

    @Post('jobs')
    @ApiOperation({ summary: "Create a job" })
    async create(@Request() req: RequestExpress & { user: CurrentUser }, @Body(ValidationPipe) dto: CreateJobDto) {
        return await this.jobService.createJob(req, dto);
    }

    @Patch('jobs/:id')
    @ApiOperation({ summary: "Update a job" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async update(@Param('id') id: string, @Body(ValidationPipe) dto: UpdateJobDto) {
        return await this.jobService.updateJob(id, dto);
    }

    @Patch('jobs/:id/change-status')
    @ApiOperation({ summary: "Patch a job to a new status" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async updateJobStatus(@Param('id') id: string, @Body(ValidationPipe) dto: UpdateJobStatusDto) {
        return await this.jobService.updateJobStatus(id, dto);
    }

    @Delete('jobs/:id')
    @ApiOperation({ summary: "Delete a job" })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    async delete(@Param('id') id: string) {
        return await this.jobService.deleteJob(id);
    }
}
