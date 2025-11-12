import { Adherence } from './enums';

export interface Resume {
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
}

export interface ResumeExperience {
  id: string;
  resume_id: string;

  title: string;
  company: string;
  start_date: Date;
  end_date?: Date;
  description?: string;

  created_at: Date;
  updated_at: Date;
}

export interface ResumeEducation {
  id: string;
  resume_id: string;

  program: string;
  institution: string;
  start_date?: Date;
  end_date?: Date;

  created_at: Date;
  updated_at: Date;
}