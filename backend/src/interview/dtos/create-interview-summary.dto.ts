import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateInterviewSummaryDto {
    @ApiProperty({
        description:
            "Concise summary of the candidate’s strengths observed during the interview.",
        example:
            "Pontos fortes: comunicação clara; domínio de NestJS; experiência com testes automatizados; postura colaborativa.",
    })
    @IsString()
    @IsNotEmpty()
    strengths: string;

    @ApiProperty({
        description:
            "Concise summary of weaknesses or areas for improvement observed during the interview.",
        example:
            "Pontos a desenvolver: pouca prática com SQL avançado; dificuldade em explicar design patterns; algumas hesitações ao falar de DevOps.",
    })
    @IsString()
    @IsNotEmpty()
    weaknesses: string;
}
