export interface SendJobMessageRequest {
  message: string;
  sessionId: string;
}

export interface UploadResumeRequest {
  file: File;
  sessionId?: string;
}