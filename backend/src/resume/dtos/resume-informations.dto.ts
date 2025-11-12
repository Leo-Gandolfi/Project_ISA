import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ArrayNotEmpty, IsDate, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { FlexibleDate } from "src/common/decorators/flexible-date.decorator";

export class ResumeExperiencesDto {
    @ApiProperty({
        description: "Job title/role.",
        example: "Desenvolvedor Fullstack Pleno",
    })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiProperty({
        description: "Company/organization name.",
        example: "XPTO Tecnologia",
    })
    @IsString()
    @IsNotEmpty()
    company: string;

    @ApiProperty({
        description:
            "Start date (accepted: dd/MM/yyyy, yyyy/MM/dd, yyyy-MM-dd, dd-MM-yyyy).",
        type: String,
        format: "date",
        example: "01/01/2023",
    })
    @FlexibleDate({ mode: 'local' })
    @IsDate()
    startDate: Date;

    @ApiPropertyOptional({
        description:
            "End date (omit for current role). Accepted formats: dd/MM/yyyy, yyyy/MM/dd, yyyy-MM-dd, dd-MM-yyyy.",
        type: String,
        format: "date",
        example: "01/12/2024",
    })
    @FlexibleDate({ mode: 'local' })
    @IsOptional()
    @IsDate()
    endDate?: Date;

    @ApiPropertyOptional({
        description: "Brief summary of responsibilities/achievements.",
        example: "Desenvolvimento de APIs REST, testes automatizados e code review.",
    })
    @IsOptional()
    @IsString()
    description?: string;
}

export class ResumeEducationsDto {
    @ApiProperty({
        description: "Program/degree name.",
        example: "Bacharelado em Ciência da Computação",
    })
    @IsString()
    @IsNotEmpty()
    program: string;

    @ApiProperty({
        description: "Educational institution.",
        example: "Universidade de São Paulo",
    })
    @IsString()
    @IsNotEmpty()
    institution: string;

    @ApiPropertyOptional({
        description:
            "Program start date (accepted: dd/MM/yyyy, yyyy/MM/dd, yyyy-MM-dd, dd-MM-yyyy).",
        type: String,
        format: "date",
        example: "01/01/2017",
    })
    @FlexibleDate({ mode: 'local' })
    @IsOptional()
    @IsDate()
    startDate?: Date;

    @ApiPropertyOptional({
        description:
            "Completion date (omit if in progress). Accepted formats: dd/MM/yyyy, yyyy/MM/dd, yyyy-MM-dd, dd-MM-yyyy.",
        type: String,
        format: "date",
        example: "01/01/2021",
    })
    @FlexibleDate({ mode: 'local' })
    @IsOptional()
    @IsDate()
    endDate?: Date;
}

export class ResumeInformationsDto {
    @ApiProperty({
        description: "Candidate's full name.",
        example: "João Almeida de Souza",
    })
    @IsString()
    @IsNotEmpty()
    fullName: string;

    @ApiProperty({
        description: "Declared gender.",
        example: "Masculino",
    })
    @IsString()
    @IsNotEmpty()
    gender: string;

    @ApiProperty({
        description:
            "Date of birth (accepted: dd/MM/yyyy, yyyy/MM/dd, yyyy-MM-dd, dd-MM-yyyy).",
        type: String,
        format: "date",
        example: "20/05/1999",
    })
    @FlexibleDate({ mode: 'local' })
    @IsDate()
    birthDate: Date;

    @ApiProperty({
        description: "City/State of residence to display.",
        example: "Pompéia, SP",
    })
    @IsString()
    @IsNotEmpty()
    residence: string;

    @ApiPropertyOptional({
        description: "List of professional experiences.",
        type: [ResumeExperiencesDto],
        example: [
            {
                title: "Desenvolvedor Fullstack Pleno",
                company: "XPTO Tecnologia",
                startDate: "01/01/2023",
                endDate: "01/12/2024",
                description:
                    "Desenvolvimento e manutenção de APIs REST e testes automatizados.",
            },
            {
                title: "Desenvolvedor Fullstack Júnior",
                company: "XPTO Tecnologia",
                startDate: "01/01/2022",
                endDate: "01/12/2023",
            },
        ],
    })
    @IsOptional()
    experiences?: ResumeExperiencesDto[];

    @ApiProperty({
        description: "List of academic records.",
        type: [ResumeEducationsDto],
        example: [
            {
                program: "Bacharelado em Ciência da Computação",
                institution: "Universidade de São Paulo",
                startDate: "01/01/2017",
                endDate: "01/01/2021",
            },
        ],
    })
    @ArrayNotEmpty()
    educations: ResumeEducationsDto[];
}
