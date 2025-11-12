import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { JobAgentResponse, ResumeAgentResponse } from '@shared/api/responses';
import { SendJobMessageRequest, UploadResumeRequest } from '@shared/api/requests';
import { environment } from '@environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AgentService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private readonly http: HttpClient) { }

  sendJobMessage(req: SendJobMessageRequest): Observable<JobAgentResponse> {
    const endpoint = `${this.apiUrl}/agent/job`;
    const params = new HttpParams().set('sessionId', req.sessionId);
    const body = { message: req.message };

    return this.http.post<any>(endpoint, body, { params }).pipe(
      map((response) => {
        if (response && typeof response.reply === 'object' && response.reply !== null) {
          return response.reply as JobAgentResponse;
        }
        return response as JobAgentResponse;
      })
    );
  }

  uploadResume(req: UploadResumeRequest): Observable<ResumeAgentResponse> {
    const endpoint = `${this.apiUrl}/agent/resume`;

    const formData = new FormData();
    formData.append('file', req.file);

    let params = new HttpParams();
    if (req.sessionId) {
      params = params.set('sessionId', req.sessionId);
    }

    return this.http.post<ResumeAgentResponse>(endpoint, formData, { params });
  }
}
