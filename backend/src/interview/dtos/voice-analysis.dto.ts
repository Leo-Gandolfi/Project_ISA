import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
    ArrayNotEmpty,
    IsArray,
    IsNumber,
    IsOptional,
    IsString,
    Min,
    ValidateNested,
} from "class-validator";

export class VoiceAnalysisMetadataDto {
    @ApiProperty({
        description: "Model identifier used by the AI.",
        example: "voice-analyzer-v2",
    })
    @IsString()
    model!: string;

    @ApiProperty({
        description: "Model version string.",
        example: "2.1.0",
    })
    @IsString()
    version!: string;

    @ApiProperty({
        description: "Language code of the audio.",
        example: "pt-BR",
    })
    @IsString()
    language!: string;

    @ApiProperty({
        description: "Total audio duration in seconds.",
        example: 734,
    })
    @IsNumber()
    @Min(0)
    audio_duration_sec!: number;

    @ApiPropertyOptional({
        description: "Audio sampling rate in Hz.",
        example: 44100,
    })
    @IsOptional()
    @IsNumber()
    @Min(1)
    sample_rate_hz?: number;

    @ApiPropertyOptional({
        description: "Processing stages applied by the pipeline.",
        example: ["vad", "asr", "prosody", "nlp"],
        type: [String],
    })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    pipeline?: string[];
}

export class VoiceAnalysisAggregatesDto {
    @ApiProperty({
        description: "Estimated pause rate per minute.",
        example: 5.2,
    })
    @IsNumber()
    @Min(0)
    pause_rate_per_min!: number;

    @ApiProperty({
        description: "Estimated hesitation rate per minute.",
        example: 2.1,
    })
    @IsNumber()
    @Min(0)
    hesitation_rate_per_min!: number;

    @ApiProperty({
        description: "Estimated words per minute (speaking rate).",
        example: 138,
    })
    @IsNumber()
    @Min(0)
    words_per_min!: number;

    @ApiPropertyOptional({
        description:
            "Overall sentiment score (model-defined scale, e.g., -1..1 or 0..1).",
        example: 0.34,
    })
    @IsOptional()
    @IsNumber()
    sentiment?: number;

    @ApiPropertyOptional({
        description: "Overall tone label inferred by the model.",
        example: "Confiante",
    })
    @IsOptional()
    @IsString()
    tone?: string;
}

export class VoiceAnalysisPauseDto {
    @ApiProperty({
        description: "Pause start (milliseconds from audio start).",
        example: 10200,
    })
    @IsNumber()
    @Min(0)
    start_ms!: number;

    @ApiProperty({
        description: "Pause duration in milliseconds.",
        example: 620,
    })
    @IsNumber()
    @Min(1)
    duration_ms!: number;
}

export class VoiceAnalysisHesitationDto {
    @ApiProperty({
        description: "Hesitation token label.",
        example: "uhm",
    })
    @IsString()
    type!: string;

    @ApiProperty({
        description: "Hesitation start (milliseconds from audio start).",
        example: 28400,
    })
    @IsNumber()
    @Min(0)
    start_ms!: number;
}

export class VoiceAnalysisSegmentDto {
    @ApiProperty({
        description: "Segment start (milliseconds from audio start).",
        example: 0,
    })
    @IsNumber()
    @Min(0)
    start_ms!: number;

    @ApiProperty({
        description: "Segment end (milliseconds from audio start).",
        example: 45000,
    })
    @IsNumber()
    @Min(1)
    end_ms!: number;

    @ApiProperty({
        description: "List of detected pauses within the segment.",
        type: [VoiceAnalysisPauseDto],
        example: [
            { start_ms: 10200, duration_ms: 620 },
            { start_ms: 28350, duration_ms: 810 },
        ],
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => VoiceAnalysisPauseDto)
    pauses!: VoiceAnalysisPauseDto[];

    @ApiProperty({
        description: "List of detected hesitations within the segment.",
        type: [VoiceAnalysisHesitationDto],
        example: [
            { type: "uhm", start_ms: 28400 },
            { type: "ééé", start_ms: 31120 },
        ],
    })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => VoiceAnalysisHesitationDto)
    hesitations!: VoiceAnalysisHesitationDto[];

    @ApiPropertyOptional({
        description: "Words per minute estimated for the segment.",
        example: 142,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    wpm?: number;

    @ApiPropertyOptional({
        description: "Sentiment score for the segment (model-defined scale).",
        example: 0.41,
    })
    @IsOptional()
    @IsNumber()
    sentiment?: number;

    @ApiPropertyOptional({
        description: "High-level topics mentioned in the segment (if detected).",
        example: ["apresentacao", "experiencia-geral", "nodejs"],
        type: [String],
    })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    topics?: string[];
}

export class VoiceAnalysisPayloadDto {
    @ApiProperty({
        description: "Metadata about the audio and the AI pipeline used.",
        type: VoiceAnalysisMetadataDto,
        example: {
            model: "voice-analyzer-v2",
            version: "2.1.0",
            language: "pt-BR",
            audio_duration_sec: 734,
            sample_rate_hz: 44100,
            pipeline: ["vad", "asr", "prosody", "nlp"],
        },
    })
    @ValidateNested()
    @Type(() => VoiceAnalysisMetadataDto)
    metadata!: VoiceAnalysisMetadataDto;

    @ApiProperty({
        description:
            "Global aggregates aligned with US21 (pauses, hesitations, WPM, tone/sentiment).",
        type: VoiceAnalysisAggregatesDto,
        example: {
            pause_rate_per_min: 5.2,
            hesitation_rate_per_min: 2.1,
            words_per_min: 138,
            sentiment: 0.34,
            tone: "confiante",
        },
    })
    @ValidateNested()
    @Type(() => VoiceAnalysisAggregatesDto)
    aggregates!: VoiceAnalysisAggregatesDto;

    @ApiProperty({
        description:
            "Time-bounded segments with local pause/hesitation metrics and optional WPM/sentiment.",
        type: [VoiceAnalysisSegmentDto],
        example: [
            {
                start_ms: 0,
                end_ms: 45000,
                pauses: [
                    { start_ms: 10200, duration_ms: 620 },
                    { start_ms: 28350, duration_ms: 810 },
                ],
                hesitations: [
                    { type: "uhm", start_ms: 28400 },
                    { type: "ééé", start_ms: 31120 },
                ],
                wpm: 142,
                sentiment: 0.41,
                topics: ["apresentacao", "experiencia-geral", "nodejs"],
            },
        ],
    })
    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => VoiceAnalysisSegmentDto)
    segments!: VoiceAnalysisSegmentDto[];

    @ApiPropertyOptional({
        description:
            "Optional AI suggestions for the recruiter (follow-ups, deeper probes).",
        example: [
            "Pedir exemplo prático de otimização de consultas SQL.",
            "Aprofundar em testes automatizados e cobertura.",
        ],
        type: [String],
    })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    suggestions?: string[];
}
