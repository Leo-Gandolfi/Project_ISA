import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString, IsInt, Min, Max, IsDate } from "class-validator";
import { Type } from "class-transformer";
import { Adherence } from "generated/prisma";
import { PaginationDto } from "src/common/dtos/pagination.dto";
import { FlexibleDate } from "src/common/decorators/flexible-date.decorator";

export class ResumeFiltersDto extends PaginationDto {
    @ApiPropertyOptional({
        description: "Filter resumes submitted for a specific job id",
    })
    @IsOptional()
    @IsString()
    jobId?: string;

    @ApiPropertyOptional({
        description: "Filter resumes uploaded by a specific candidate id",
    })
    @IsOptional()
    @IsString()
    candidateId?: string;

    @ApiPropertyOptional({
        description: "Filter resumes by candidate full name",
    })
    @IsOptional()
    @IsString()
    fullName?: string;

    @ApiPropertyOptional({
        description: "Filter resumes by gender",
    })
    @IsOptional()
    @IsString()
    gender?: string;

    @ApiPropertyOptional({
        description:
            "Filter resumes by birth date (supports dd/MM/yyyy, yyyy/MM/dd, yyyy-MM-dd, dd-MM-yyyy)",
        type: String,
        format: "date",
    })
    @IsOptional()
    @FlexibleDate({ mode: "local" })
    @IsDate()
    birthDate?: Date;

    @ApiPropertyOptional({
        description: "Filter resumes by residence",
    })
    @IsOptional()
    @IsString()
    residence?: string;

    @ApiPropertyOptional({
        description: "Filter resumes by adherence",
        enum: Adherence,
        enumName: "Adherence",
    })
    @IsOptional()
    @IsEnum(Adherence)
    adherence?: Adherence;

    @ApiPropertyOptional({
        description: "Filter resumes by adherence percentage (0–100)",
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(100)
    adherencePercentage?: number;
}
