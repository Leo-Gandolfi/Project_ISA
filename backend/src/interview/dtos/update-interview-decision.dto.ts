import { PartialType } from "@nestjs/swagger";
import { SetInterviewDecisionDto } from "./set-interview-decision.dto";

export class UpdateInterviewDecisionDto extends PartialType (SetInterviewDecisionDto) {}