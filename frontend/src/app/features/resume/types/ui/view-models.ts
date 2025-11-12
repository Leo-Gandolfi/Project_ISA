import { Adherence } from '../domain/enums';
import { ResumeEducation, ResumeExperience } from '../domain/resume';

export interface ResumeWithUrls {
  id: string;
  full_name: string;
  gender: string;
  birth_date: Date;
  residence: string;

  original_name: string;
  file_name: string;
  mime_type: string;
  size: number;
  path: string;

  adherence: Adherence;
  adherence_percentage?: number;

  uploaded_at: Date;
  uploaded_by_id: string;

  review_note?: string;
  reviewed_at?: Date;
  reviewed_by_id: string;

  job_id?: string;

  updated_at: Date;

  experiences: ResumeExperience[];
  educations: ResumeEducation[];

  viewUrl?: string;
  viewExpiresAt: Date;
  downloadUrl: string;
  downloadExpiresAt: Date;
}

export interface ResumeUiListItem {
  id: string;
  fullName: string;
  gender: string;
  age: number;
  lastExperienceTitle: string | null;
  lastEducationProgram: string | null;
  lastEducationInstitution?: string | null;
}