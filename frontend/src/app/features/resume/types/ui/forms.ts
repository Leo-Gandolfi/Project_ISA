import { Adherence } from '../domain/enums';

export interface ResumeExperienceForm {
  id: string;
  resume_id: string;

  title: string;
  company: string;
  start_date: string;
  end_date?: string;
  description?: string;

  created_at: Date;
  updated_at: Date;
}

export interface ResumeEducationForm {
  id: string;
  resume_id: string;

  program: string;
  institution: string;
  start_date?: string;
  end_date?: string;

  created_at: Date;
  updated_at: Date;
}

export interface ResumeWithUrlsForm {
  id: string;
  full_name: string;
  gender: string;
  birth_date: string;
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

  experiences: ResumeExperienceForm[];
  educations:  ResumeEducationForm[];

  viewUrl?: string;
  viewExpiresAt: Date;
  downloadUrl: string;
  downloadExpiresAt: Date;
}