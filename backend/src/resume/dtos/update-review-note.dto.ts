import { PartialType } from '@nestjs/swagger';
import { CreateReviewNoteDto } from "./create-review-note.dto";

export class UpdateReviewNoteDto extends PartialType (CreateReviewNoteDto) {}