import { ApiProperty } from "@nestjs/swagger";
import { IsEnum } from "class-validator";
import { JobStatus } from "generated/prisma";

export class UpdateJobStatusDto {
    @ApiProperty({
        description:
            "Lifecycle state of the job posting.",
        enum: JobStatus,
        example: JobStatus.PAUSADA,
    })
    @IsEnum(JobStatus)
    status: JobStatus;
}