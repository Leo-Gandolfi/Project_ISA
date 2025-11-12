import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDate, IsOptional, IsString } from "class-validator";
import { FlexibleDate } from "src/common/decorators/flexible-date.decorator";
import { FlexibleTime } from "src/common/decorators/flexible-time.decorator";

export class ScheduleInterviewDto {
    @ApiProperty({
        description: "Interviewer id.",
        example: "a004829d-89a0-4088-80d3-f8e6445ff378",
    })
    @IsString()
    interviewerId: string;

    @ApiProperty({
        description: "Candidate id.",
        example: "f8c308ac-09af-4742-a461-fa59cbf9b81e",
    })
    @IsString()
    candidateId: string;

    @ApiProperty({
        description: "Job id.",
        example: "55e19647-586c-42b0-9c84-3e1f4c0558b8",
    })
    @IsString()
    jobId: string;

    @ApiProperty({
        description: "Meeting URL used for the interview.",
        example: "https://meet.google.com/abc-defg-hij",
    })
    @IsString()
    link: string;

    @ApiPropertyOptional({
        description: "Additional notes or instructions for the interview.",
        example: "Bom candidato.",
    })
    @IsOptional()
    @IsString()
    notes?: string;

    @ApiProperty({
        description:
            "Interview date in local time (accepted: dd/MM/yyyy, yyyy/MM/dd, yyyy-MM-dd, dd-MM-yyyy).",
        type: String,
        format: "date",
        example: "01/10/2025",
    })
    @FlexibleDate({ mode: "local" })
    @IsDate()
    date: Date;

    @ApiProperty({
        description: "Start time in 24-hour format HH:mm.",
        type: String,
        format: "time",
        example: "09:00",
    })
    @FlexibleTime({ mode: "local" })
    @IsDate()
    startTime: Date;

    @ApiProperty({
        description: "End time in 24-hour format HH:mm.",
        type: String,
        format: "time",
        example: "10:00",
    })
    @FlexibleTime({ mode: "local" })
    @IsDate()
    endTime: Date;
}