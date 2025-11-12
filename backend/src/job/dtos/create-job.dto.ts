import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { ArrayNotEmpty, IsArray, IsEnum, IsString, ValidateNested } from "class-validator";
import { ContractType, JobStatus, RequirementType, Visibility } from "generated/prisma";

class RequirementCreateDto {
    @ApiProperty({
        description: "Requirement text shown to candidates.",
        example: "Bacharelado em Engenharia da Computação ou áreas correlatas",
    })
    @IsString()
    requirement: string;

    @ApiProperty({
        description: "Requirement type for this item.",
        enum: RequirementType,
        example: RequirementType.OBRIGATORIO,
    })
    @IsEnum(RequirementType)
    requirementType: RequirementType;
}

export class CreateJobDto {
    @ApiProperty({
        description: "Job title shown to candidates.",
        example: "Desenvolvedor Fullstack",
    })
    @IsString()
    title: string;

    @ApiProperty({
        description: "Department or functional area the role belongs to.",
        example: "TI",
    })
    @IsString()
    area: string;

    @ApiProperty({
        description: "City/region where the job is based (displayed to candidates).",
        example: "Pompéia, SP",
    })
    @IsString()
    locality: string;

    @ApiProperty({
        description:
            "Plain-text body for the responsibilities section shown to candidates.",
        example:
            "Desenvolver e manter APIs REST, escrever testes automatizados e garantir qualidade do código e participar de revisões de código e planejamento de sprints.",
    })
    @IsString()
    responsibilities: string;

    @ApiProperty({
        description: "List of requirements with explicit type",
        type: [RequirementCreateDto],
        example: [
            { requirement: "Bacharelado em Engenharia da Computação", requirementType: RequirementType.OBRIGATORIO },
            { requirement: "Experiência com DevOps", requirementType: RequirementType.DESEJAVEL },
        ],
    })
    @IsArray()
    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => RequirementCreateDto)
    requirements: RequirementCreateDto[];

    @ApiProperty({
        description:
            "Lifecycle state of the job posting.",
        enum: JobStatus,
        example: JobStatus.EM_ANDAMENTO,
    })
    @IsEnum(JobStatus)
    status: JobStatus;

    @ApiProperty({
        description:
            "Who can view the posting (visibility policy).",
        enum: Visibility,
        example: Visibility.PUBLICA,
    })
    @IsEnum(Visibility)
    visibility: Visibility;

    @ApiProperty({
        description:
            "Type of employment contract/work arrangement",
        enum: ContractType,
        example: ContractType.PRESENCIAL,
    })
    @IsEnum(ContractType)
    contractType: ContractType;
}