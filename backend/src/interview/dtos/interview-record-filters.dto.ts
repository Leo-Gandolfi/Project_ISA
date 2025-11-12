import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { PaginationDto } from "src/common/dtos/pagination.dto";

enum VideoMimeType {
    MP4 = "video/mp4",
    WEBM = "video/webm",
}

export class InterviewRecordFiltersDto extends PaginationDto {
    @ApiPropertyOptional({
        description: "Filter records by video MIME type.",
        enum: VideoMimeType,
        enumName: "VideoMimeType",
    })
    @IsOptional()
    @IsEnum(VideoMimeType)
    mimeType?: VideoMimeType;
}
