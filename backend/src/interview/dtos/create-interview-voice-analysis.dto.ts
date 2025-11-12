import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { VoiceAnalysisPayloadDto } from "./voice-analysis.dto";

export class CreateInterviewVoiceAnalysisDto {
  @ApiProperty({
    description:
      "AI-generated voice analysis payload (JSON object) derived from the interview audio. Focused on pauses, hesitations, speaking rate (WPM), tone/sentiment, and segmented metrics.",
    type: VoiceAnalysisPayloadDto,
  })
  @ValidateNested()
  @Type(() => VoiceAnalysisPayloadDto)
  analysisJson!: VoiceAnalysisPayloadDto;

  @ApiPropertyOptional({
    description:
      "Optional human-written summary highlighting the most relevant insights from the AI analysis (can be saved or exported).",
    example:
      "Resumo: Tom seguro no início; leve aumento de hesitações ao falar sobre SQL. Recomenda-se solicitar um exemplo prático e aprofundar em testes automatizados.",
  })
  @IsOptional()
  @IsString()
  summary?: string;
}