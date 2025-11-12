import { ContractType, JobStatus, Visibility } from "generated/prisma";
import { PaginationDto } from "src/common/dtos/pagination.dto";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";

export class JobFiltersDto extends PaginationDto {
    @ApiPropertyOptional({
        description: "Search text for job title"
    })
    @IsOptional()
    title?: string;

    @ApiPropertyOptional({
        description: "Search text for job area"
    })
    @IsOptional()
    area?: string;

    @ApiPropertyOptional({
        description: "Search text for job locality"
    })
    @IsOptional()
    locality?: string;

    @ApiPropertyOptional({
        description: "Filter by job status",
        enum: JobStatus,
        enumName: 'JobStatus'
    })
    @IsOptional()
    @IsEnum(JobStatus)
    status?: JobStatus;

    @ApiPropertyOptional({
        description: "Filter by job visibility",
        enum: Visibility,
        enumName: 'Visibility'
    })
    @IsOptional()
    @IsEnum(Visibility)
    visibility?: Visibility;

    @ApiPropertyOptional({
        description: "Filter by contract type",
        enum: ContractType,
        enumName: 'ContractType'
    })
    @IsOptional()
    @IsEnum(ContractType)
    contractType?: ContractType;
}