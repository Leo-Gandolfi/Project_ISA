import { ApiSuccess } from "@shared/api/responses";

export interface StandaloneResumeUploadResponse {
  key: string;
  etag: string;
  resumeId: string;
}

export type InvalidateResumeResponse = ApiSuccess<{ id: string }>;
export type DeleteResumeResponse = ApiSuccess<{ id: string }>;