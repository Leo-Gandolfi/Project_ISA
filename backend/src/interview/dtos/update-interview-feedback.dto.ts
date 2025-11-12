import { PartialType } from "@nestjs/swagger";
import { CreateInterviewFeedbackDto } from "./create-interview-feedback.dto";

export class UpdateInterviewFeedbackDto extends PartialType (CreateInterviewFeedbackDto) {}