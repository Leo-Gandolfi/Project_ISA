export interface ResumeExperienceDto {
  title: string;
  company: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface ResumeEducationDto {
  program: string;
  institution: string;
  startDate?: string;
  endDate?: string;
}

export interface StandaloneResumeUploadRequest {
  fullName: string;
  gender: string;
  birthDate: string;
  residence: string;
  experiences: ResumeExperienceDto[];
  educations: ResumeEducationDto[];
  file: File;
}

export interface UpdateResumeRequest {
  id: string;

  fullName?: string;
  gender?: string;
  birthDate?: string;
  residence?: string;

  experiences?: ResumeExperienceDto[];
  educations?:  ResumeEducationDto[];

  file?: File | null;
}