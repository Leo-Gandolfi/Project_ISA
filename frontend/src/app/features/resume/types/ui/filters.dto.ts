import { PaginationDto } from "@shared/api/pagination";
import { ResumeStatus } from "@resumes/types/domain/enums";

export interface ResumeUiListScreenFiltersDto extends PaginationDto {
  status: ResumeStatus;
}