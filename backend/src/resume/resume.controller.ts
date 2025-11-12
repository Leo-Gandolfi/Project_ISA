import {
    Controller,
    Post,
    UploadedFile,
    UseInterceptors,
    Request,
    Param,
    Body,
    ValidationPipe,
    Get,
    Query,
    UseGuards,
    Patch,
    Delete,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiParam } from '@nestjs/swagger';
import { ResumeService } from './resume.service';
import { Request as RequestExpress } from 'express';
import { CurrentUser } from 'src/common/interfaces/user.interface';
import {
    ResumeEducationsDto,
    ResumeExperiencesDto,
    ResumeInformationsDto,
} from './dtos/resume-informations.dto';
import { ParseJsonArrayPipe } from 'src/common/pipes/parse-json-array.pipe';
import { ResumeFiltersDto } from './dtos/resume-filters.dto';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateReviewNoteDto } from './dtos/create-review-note.dto';
import { UpdateReviewNoteDto } from './dtos/update-review-note.dto';
import { UpdateResumeInformationsDto } from './dtos/update-resume-informations.dto';
import { EmptyToUndefinedPipe } from 'src/common/pipes/empty-to-undefined.pipe';
import { ResumeUiListScreenFiltersDto } from './dtos/resume-list-for-screen-filters.dto';

@ApiBearerAuth('Bearer')
@UseGuards(AuthGuard)
@Controller('api')
export class ResumeController {
    constructor(private readonly resumeService: ResumeService) { }

    @Get('resumes')
    @ApiOperation({ summary: "List resumes with optional pagination and filtering" })
    async getAll(
        @Request() req: RequestExpress & { user: CurrentUser },
        @Query(new ValidationPipe({ transform: true, whitelist: true })) filters?: ResumeFiltersDto
    ) {
        return await this.resumeService.findAll(req, filters);
    }

    @Get('resumes/ui-list')
    @ApiOperation({
        summary: 'Minimal listing for UI (screen-specific)'
    })
    async getUiList(
        @Request() req: RequestExpress & { user: CurrentUser },
        @Query(new ValidationPipe({ transform: true, whitelist: true }))
        filters: ResumeUiListScreenFiltersDto
    ) {
        return await this.resumeService.findListForScreen(req, filters);
    }

    @Get('resumes/:id')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Retrieve resume by ID" })
    async getOne(@Param('id') id: string) {
        return await this.resumeService.findOne(id);
    }

    @Post('resumes')
    @ApiOperation({ summary: 'Upload a standalone resume (not linked to any job)' })
    @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                fullName: {
                    type: 'string',
                    description: "Candidate's full name.",
                    example: 'João Almeida de Souza',
                },
                gender: {
                    type: 'string',
                    description: 'Declared gender.',
                    example: 'Masculino',
                },
                birthDate: {
                    type: 'string',
                    format: 'date',
                    description: 'Date of birth (dd/MM/yyyy supported).',
                    example: '20/05/1999',
                },
                residence: {
                    type: 'string',
                    description: 'City/State of residence to display.',
                    example: 'Pompéia, SP',
                },
                experiences: {
                    type: 'array',
                    description: 'List of professional experiences.',
                    items: {
                        type: 'object',
                        properties: {
                            title: {
                                type: 'string',
                                description: 'Job title/role.',
                                example: 'Desenvolvedor Fullstack Pleno',
                            },
                            company: {
                                type: 'string',
                                description: 'Company/organization name.',
                                example: 'XPTO Tecnologia',
                            },
                            startDate: {
                                type: 'string',
                                format: 'date',
                                description:
                                    'Start date (dd/MM/yyyy supported; use the first day when only month/year is known).',
                                example: '01/01/2023',
                            },
                            endDate: {
                                type: 'string',
                                format: 'date',
                                nullable: true,
                                description: 'End date (omit if current).',
                                example: '01/12/2024',
                            },
                            description: {
                                type: 'string',
                                nullable: true,
                                description: 'Brief summary of responsibilities/achievements.',
                                example:
                                    'Desenvolvimento e manutenção de APIs REST e testes automatizados.',
                            },
                        },
                        required: ['title', 'company', 'startDate'],
                    },
                    example: [
                        {
                            title: 'Desenvolvedor Fullstack Pleno',
                            company: 'XPTO Tecnologia',
                            startDate: '01/01/2023',
                            endDate: '01/12/2024',
                            description:
                                'Desenvolvimento e manutenção de APIs REST e testes automatizados.',
                        },
                        {
                            title: 'Desenvolvedor Fullstack Júnior',
                            company: 'XPTO Tecnologia',
                            startDate: '01/01/2022',
                            endDate: '01/12/2023',
                        },

                    ],
                },
                educations: {
                    type: 'array',
                    description: 'List of academic records.',
                    items: {
                        type: 'object',
                        properties: {
                            program: {
                                type: 'string',
                                description: 'Program/degree name.',
                                example: 'Bacharelado em Ciência da Computação',
                            },
                            institution: {
                                type: 'string',
                                description: 'Educational institution.',
                                example: 'Universidade de São Paulo',
                            },
                            startDate: {
                                type: 'string',
                                format: 'date',
                                nullable: true,
                                description:
                                    'Program start date (dd/MM/yyyy supported; use the first day when only month/year is known).',
                                example: '01/01/2017',
                            },
                            endDate: {
                                type: 'string',
                                format: 'date',
                                nullable: true,
                                description: 'Completion date (omit if in progress).',
                                example: '01/01/2021',
                            },
                        },
                        required: ['program', 'institution'],
                    },
                    example: [
                        {
                            program: 'Bacharelado em Ciência da Computação',
                            institution: 'Universidade de São Paulo',
                            startDate: '01/01/2017',
                            endDate: '01/01/2021',
                        }

                    ],
                },
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'Resume file (PDF or DOCX).',
                },
            },
            required: [
                'fullName',
                'gender',
                'birthDate',
                'residence',
                'experiences',
                'educations',
                'file',
            ],
        },
    })
    async uploadStandaloneResume(
        @Request() req: RequestExpress & { user: CurrentUser },
        @Body(
            new EmptyToUndefinedPipe({ trim: true, treatEmptyStringAsMissing: true }),
            new ParseJsonArrayPipe('experiences', ResumeExperiencesDto, { treatEmptyStringAsMissing: true }),
            new ParseJsonArrayPipe('educations', ResumeEducationsDto, { treatEmptyStringAsMissing: true }),
            new ValidationPipe({ transform: true, whitelist: true })
        ) dto: ResumeInformationsDto,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return await this.resumeService.uploadStandaloneResume(req, dto, file);
    }

    @Post('resumes/:jobId')
    @ApiOperation({ summary: 'Upload a resume for the specified job' })
    @ApiParam({ name: 'jobId', schema: { type: 'string', format: 'uuid' } })
    @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                fullName: {
                    type: 'string',
                    description: "Candidate's full name.",
                    example: 'João Almeida de Souza',
                },
                gender: {
                    type: 'string',
                    description: 'Declared gender.',
                    example: 'Masculino',
                },
                birthDate: {
                    type: 'string',
                    format: 'date',
                    description: 'Date of birth (dd/MM/yyyy supported).',
                    example: '20/05/1999',
                },
                residence: {
                    type: 'string',
                    description: 'City/State of residence to display.',
                    example: 'Pompéia, SP',
                },
                experiences: {
                    type: 'array',
                    description: 'List of professional experiences.',
                    items: {
                        type: 'object',
                        properties: {
                            title: {
                                type: 'string',
                                description: 'Job title/role.',
                                example: 'Desenvolvedor Fullstack Pleno',
                            },
                            company: {
                                type: 'string',
                                description: 'Company/organization name.',
                                example: 'XPTO Tecnologia',
                            },
                            startDate: {
                                type: 'string',
                                format: 'date',
                                description:
                                    'Start date (dd/MM/yyyy supported; use the first day when only month/year is known).',
                                example: '01/01/2023',
                            },
                            endDate: {
                                type: 'string',
                                format: 'date',
                                nullable: true,
                                description: 'End date (omit if current).',
                                example: '01/12/2024',
                            },
                            description: {
                                type: 'string',
                                nullable: true,
                                description: 'Brief summary of responsibilities/achievements.',
                                example:
                                    'Desenvolvimento e manutenção de APIs REST e testes automatizados.',
                            },
                        },
                        required: ['title', 'company', 'startDate'],
                    },
                    example: [
                        {
                            title: 'Desenvolvedor Fullstack Pleno',
                            company: 'XPTO Tecnologia',
                            startDate: '01/01/2023',
                            endDate: '01/12/2024',
                            description:
                                'Desenvolvimento e manutenção de APIs REST e testes automatizados.',
                        },
                        {
                            title: 'Desenvolvedor Fullstack Júnior',
                            company: 'XPTO Tecnologia',
                            startDate: '01/01/2022',
                            endDate: '01/12/2023',
                        },

                    ],
                },
                educations: {
                    type: 'array',
                    description: 'List of academic records.',
                    items: {
                        type: 'object',
                        properties: {
                            program: {
                                type: 'string',
                                description: 'Program/degree name.',
                                example: 'Bacharelado em Ciência da Computação',
                            },
                            institution: {
                                type: 'string',
                                description: 'Educational institution.',
                                example: 'Universidade de São Paulo',
                            },
                            startDate: {
                                type: 'string',
                                format: 'date',
                                nullable: true,
                                description:
                                    'Program start date (dd/MM/yyyy supported; use the first day when only month/year is known).',
                                example: '01/01/2017',
                            },
                            endDate: {
                                type: 'string',
                                format: 'date',
                                nullable: true,
                                description: 'Completion date (omit if in progress).',
                                example: '01/01/2021',
                            },
                        },
                        required: ['program', 'institution'],
                    },
                    example: [
                        {
                            program: 'Bacharelado em Ciência da Computação',
                            institution: 'Universidade de São Paulo',
                            startDate: '01/01/2017',
                            endDate: '01/01/2021',
                        }

                    ],
                },
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'Resume file (PDF or DOCX).',
                },
            },
            required: [
                'fullName',
                'gender',
                'birthDate',
                'residence',
                'experiences',
                'educations',
                'file',
            ],
        },
    })
    async uploadResume(
        @Param('jobId') jobId: string,
        @Request() req: RequestExpress & { user: CurrentUser },
        @Body(
            new EmptyToUndefinedPipe({ trim: true, treatEmptyStringAsMissing: true }),
            new ParseJsonArrayPipe('experiences', ResumeExperiencesDto, { treatEmptyStringAsMissing: true }),
            new ParseJsonArrayPipe('educations', ResumeEducationsDto, { treatEmptyStringAsMissing: true }),
            new ValidationPipe({ transform: true, whitelist: true })
        ) dto: ResumeInformationsDto,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return await this.resumeService.uploadResume(jobId, req, dto, file);
    }

    /*
        Não precisa do role guard
        Validação dentro do método
    */
    @Patch('resumes/:id')
    @ApiOperation({ summary: 'Update resume' })
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                fullName: {
                    type: 'string',
                    description: "Candidate's full name.",
                    example: 'João Almeida de Souza',
                },
                gender: {
                    type: 'string',
                    description: 'Declared gender.',
                    example: 'Masculino',
                },
                birthDate: {
                    type: 'string',
                    format: 'date',
                    description: 'Date of birth (dd/MM/yyyy supported).',
                    example: '20/05/1999',
                },
                residence: {
                    type: 'string',
                    description: 'City/State of residence to display.',
                    example: 'Pompéia, SP',
                },
                experiences: {
                    type: 'array',
                    description: 'List of professional experiences.',
                    items: {
                        type: 'object',
                        properties: {
                            title: {
                                type: 'string',
                                description: 'Job title/role.',
                                example: 'Desenvolvedor Fullstack Pleno',
                            },
                            company: {
                                type: 'string',
                                description: 'Company/organization name.',
                                example: 'XPTO Tecnologia',
                            },
                            startDate: {
                                type: 'string',
                                format: 'date',
                                description:
                                    'Start date (dd/MM/yyyy supported; use the first day when only month/year is known).',
                                example: '01/01/2023',
                            },
                            endDate: {
                                type: 'string',
                                format: 'date',
                                nullable: true,
                                description: 'End date (omit if current).',
                                example: '01/12/2024',
                            },
                            description: {
                                type: 'string',
                                nullable: true,
                                description: 'Brief summary of responsibilities/achievements.',
                                example:
                                    'Desenvolvimento e manutenção de APIs REST e testes automatizados.',
                            },
                        },
                        required: ['title', 'company', 'startDate'],
                    },
                    example: [
                        {
                            title: 'Desenvolvedor Fullstack Pleno',
                            company: 'XPTO Tecnologia',
                            startDate: '01/01/2023',
                            endDate: '01/12/2024',
                            description:
                                'Desenvolvimento e manutenção de APIs REST e testes automatizados.',
                        },
                        {
                            title: 'Desenvolvedor Fullstack Júnior',
                            company: 'XPTO Tecnologia',
                            startDate: '01/01/2022',
                            endDate: '01/12/2023',
                        },

                    ],
                },
                educations: {
                    type: 'array',
                    description: 'List of academic records.',
                    items: {
                        type: 'object',
                        properties: {
                            program: {
                                type: 'string',
                                description: 'Program/degree name.',
                                example: 'Bacharelado em Ciência da Computação',
                            },
                            institution: {
                                type: 'string',
                                description: 'Educational institution.',
                                example: 'Universidade de São Paulo',
                            },
                            startDate: {
                                type: 'string',
                                format: 'date',
                                nullable: true,
                                description:
                                    'Program start date (dd/MM/yyyy supported; use the first day when only month/year is known).',
                                example: '01/01/2017',
                            },
                            endDate: {
                                type: 'string',
                                format: 'date',
                                nullable: true,
                                description: 'Completion date (omit if in progress).',
                                example: '01/01/2021',
                            },
                        },
                        required: ['program', 'institution'],
                    },
                    example: [
                        {
                            program: 'Bacharelado em Ciência da Computação',
                            institution: 'Universidade de São Paulo',
                            startDate: '01/01/2017',
                            endDate: '01/01/2021',
                        }

                    ],
                },
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'Resume file (PDF or DOCX).',
                },
            },
        },
    })
    async updateResume(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser },
        @Body(
            new EmptyToUndefinedPipe({ trim: true, treatEmptyStringAsMissing: true }),
            new ParseJsonArrayPipe('experiences', ResumeExperiencesDto, { treatEmptyStringAsMissing: true }),
            new ParseJsonArrayPipe('educations', ResumeEducationsDto, { treatEmptyStringAsMissing: true }),
            new ValidationPipe({
                transform: true,
                whitelist: true,
                skipUndefinedProperties: true,
                skipMissingProperties: true,
            })
        ) dto: UpdateResumeInformationsDto,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.resumeService.updateResume(id, req, dto, file);
    }

    /*
        Não precisa do role guard
        Validação dentro do método
    */
    @Patch('resumes/:id/invalidate')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Invalidate resume" })
    async invalidateResume(@Param('id') id: string, @Request() req: RequestExpress & { user: CurrentUser}) {
        return await this.resumeService.invalidateResume(id, req);
    }

    /*
        Não precisa do role guard
        Validação dentro do método
    */
    @Delete('resumes/:id')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Delete resume" })
    async deleteResume(@Param('id') id: string, @Request() req: RequestExpress & { user: CurrentUser }) {
        return await this.resumeService.deleteResume(id, req);
    }

    @Post('resumes/:id/review-note')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Creates a review note on the specified resume" })
    async createReviewNote(
        @Param('id') id: string,
        @Request() req: RequestExpress & { user: CurrentUser },
        @Body(ValidationPipe) dto: CreateReviewNoteDto
    ) {
        return await this.resumeService.createReviewNote(id, req, dto);
    }

    @Patch('resumes/:id/review-note')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Updates a review note on the specified resume" })
    async updateReviewNote(
        @Param('id') id: string,
        @Body(ValidationPipe) dto: UpdateReviewNoteDto
    ) {
        return await this.resumeService.updateReviewNotes(id, dto);
    }

    @Delete('resumes/:id/review-note')
    @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
    @ApiOperation({ summary: "Deletes a review note on the specified resume" })
    async deleteReviewNote(
        @Param('id') id: string
    ) {
        return await this.resumeService.deleteReviewNote(id);
    }
}
