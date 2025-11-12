import { PartialType } from "@nestjs/swagger";
import { CreateInterviewSummaryDto } from "./create-interview-summary.dto";

export class UpdateInterviewSummaryDto extends PartialType (CreateInterviewSummaryDto) {}