import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsDate, IsEnum, IsOptional, IsString } from "class-validator";
import { InterviewDecisionStatus } from "generated/prisma";
import { FlexibleDate } from "src/common/decorators/flexible-date.decorator";
import { PaginationDto } from "src/common/dtos/pagination.dto";

export class InterviewFiltersDto extends PaginationDto {
    @ApiPropertyOptional({
        description: "Filter interviews by a specific interviewer id",
    })
    @IsOptional()
    @IsString()
    interviewerId?: string;

    @ApiPropertyOptional({
        description: "Filter interviews by a specific candidate id",
    })
    @IsOptional()
    @IsString()
    candidateId?: string;

    @ApiPropertyOptional({
        description: "Filter interviews by a specific job id",
    })
    @IsOptional()
    @IsString()
    jobId?: string;

    @ApiPropertyOptional({
        description:
            "Filter interviews by scheduled date (supports dd/MM/yyyy, yyyy/MM/dd, yyyy-MM-dd, dd-MM-yyyy)",
        type: String,
        format: "date",
    })
    @FlexibleDate({ mode: "local" })
    @IsOptional()
    @IsDate()
    scheduledAt?: Date;

    @ApiPropertyOptional({
        description: "Filter interviews by decision status",
        enum: InterviewDecisionStatus,
        enumName: "InterviewDecisionStatus",
    })
    @IsOptional()
    @IsEnum(InterviewDecisionStatus)
    decisionStatus: InterviewDecisionStatus;
}