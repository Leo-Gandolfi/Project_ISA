import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { SegmentSpeaker } from "generated/prisma";
import { PaginationDto } from "src/common/dtos/pagination.dto";

export class InterviewTranscriptionFiltersDto extends PaginationDto {
    @ApiPropertyOptional({
        description: "",
        enum: SegmentSpeaker,
        enumName: "SegmentSpeaker"
    })
    @IsOptional()
    @IsEnum(SegmentSpeaker)
    speaker?: SegmentSpeaker;
}