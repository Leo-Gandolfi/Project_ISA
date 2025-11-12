import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateInterviewFeedbackDto {
    @ApiProperty({
        description:
            "Written feedback from the interviewer about the candidate’s performance.",
        example:
            "Boa comunicação, domínio sólido de Node.js e testes. Precisou de ajuda na parte de SQL avançado. Recomendo avançar para a próxima etapa com um desafio prático.",
    })
    @IsString()
    @IsNotEmpty()
    content: string;
}
