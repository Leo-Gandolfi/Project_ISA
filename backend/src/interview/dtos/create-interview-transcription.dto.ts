import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    ArrayNotEmpty, IsArray, IsEnum, IsInt, IsNotEmpty, IsString, Min,
    ValidateNested
} from 'class-validator';
import { SegmentSpeaker } from 'generated/prisma';

class TranscriptionSegmentDto {
    @ApiProperty({
        description: 'Start timestamp of the segment, in milliseconds since the beginning of the media.',
        example: 220,
        minimum: 0,
    })
    @IsInt()
    @Min(0)
    startMs!: number;

    @ApiProperty({
        description: 'End timestamp of the segment, in milliseconds; must be greater than start_ms.',
        example: 12220,
        minimum: 1,
    })
    @IsInt()
    @Min(1)
    endMs!: number;

    @ApiProperty({
        description: 'Identified speaker for this segment.',
        enum: SegmentSpeaker,
        example: SegmentSpeaker.ENTREVISTADOR,
    })
    @IsEnum(SegmentSpeaker)
    speaker: SegmentSpeaker = SegmentSpeaker.OUTRO;

    @ApiProperty({
        description: 'Transcribed text for the given time window.',
        example: 'Poderia falar sobre sua experiência com NestJS e validação com DTOs?',
        minLength: 1,
    })
    @IsString()
    @IsNotEmpty()
    text!: string;
}

export class CreateInterviewTranscriptionDto {
    @ApiProperty({
        description: 'Chronological list of transcription segments that compose the interview.',
        type: [TranscriptionSegmentDto],
        example: [
            {
                startMs: 220,
                endMs: 12220,
                speaker: SegmentSpeaker.ENTREVISTADOR,
                text: 'Conte um pouco sobre seus projetos com NestJS.',
            },
            {
                startMs: 12300,
                endMs: 19850,
                speaker: SegmentSpeaker.CANDIDATO,
                text: 'Trabalhei na construção de APIs REST com DTOs, Pipes e Prisma.',
            },
            {
                startMs: 20010,
                endMs: 24000,
                speaker: SegmentSpeaker.OUTRO,
                text: '(ruído de fundo) Desculpe, pode repetir a pergunta?',
            },
        ],
    })
    @IsArray()
    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => TranscriptionSegmentDto)
    segments: TranscriptionSegmentDto[];
}
