import { PartialType } from "@nestjs/swagger";
import { CreateInterviewTranscriptionDto } from "./create-interview-transcription.dto";

export class UpdateInterviewTranscriptionDto extends PartialType (CreateInterviewTranscriptionDto) {}