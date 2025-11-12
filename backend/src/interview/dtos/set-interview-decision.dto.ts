import { ApiProperty } from "@nestjs/swagger";
import { IsEnum } from "class-validator";
import { InterviewDecisionStatus } from "generated/prisma";

export class SetInterviewDecisionDto {
    @ApiProperty({
        description: 'Final decision for the candidate in this interview.',
        enum: InterviewDecisionStatus,
        example: InterviewDecisionStatus.APROVADO,
    })
    @IsEnum(InterviewDecisionStatus)
    decisionStatus: InterviewDecisionStatus;
}