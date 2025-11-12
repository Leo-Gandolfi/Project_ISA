import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";
import { RecommendationStatus } from "generated/prisma";

export class CreateInterviewFinalRecommendationDto {
    @ApiProperty({
        description:
            "Final AI recommendation for the candidate.",
        enum: RecommendationStatus,
        example: RecommendationStatus.SEGUIR,
    })
    @IsEnum(RecommendationStatus)
    recommendation: RecommendationStatus;

    @ApiProperty({
        description:
            "Objective justification supporting the final recommendation (concise, evidence-based).",
        example:
            "Dominou conceitos de arquitetura e testes; comunicação clara; poucos lapsos ao discutir SQL. Recomendo seguir.",
    })
    @IsString()
    @IsNotEmpty()
    justification: string;
}
