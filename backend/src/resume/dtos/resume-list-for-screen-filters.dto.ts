import { ApiProperty } from "@nestjs/swagger";
import { IsEnum } from "class-validator";
import { ResumeStatus } from "generated/prisma";
import { PaginationDto } from "src/common/dtos/pagination.dto";

export class ResumeUiListScreenFiltersDto extends PaginationDto {
    @ApiProperty({
        description: "Resume status",
        enum: ResumeStatus,
        enumName: "ResumeStatus"
    })
    @IsEnum(ResumeStatus)
    status: ResumeStatus;
}