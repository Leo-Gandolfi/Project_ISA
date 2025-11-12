import { PartialType } from "@nestjs/swagger";
import { ResumeInformationsDto } from "./resume-informations.dto";

export class UpdateResumeInformationsDto extends PartialType (ResumeInformationsDto) {}