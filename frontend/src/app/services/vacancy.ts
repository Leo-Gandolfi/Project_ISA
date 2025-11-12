import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Requirement {
  requirement: string;
  requirement_type: string;
}

export interface Vacancy {
  id: string;
  title: string;
  area: string;
  locality: string;
  visibility: string;
  contract_type: string;
  status: string;
  responsibilities: string;
  requirements: Requirement[];
  created_at: string;
  updated_at: string;
}

@Injectable({ providedIn: 'root' })
export class VacancyService {
  private readonly apiUrl = '/api';

  constructor(private readonly http: HttpClient) {}

  sync(params: { statuses?: string; fromDate?: string; pagesize?: number }) {
    let httpParams = new HttpParams();
    if (params?.statuses) httpParams = httpParams.set('statuses', params.statuses);
    if (params?.fromDate) httpParams = httpParams.set('fromDate', params.fromDate);
    if (params?.pagesize) httpParams = httpParams.set('pagesize', String(params.pagesize));

    return this.http.post<{ upserts: number; items: any[] }>(
      `${this.apiUrl}/vacancy/sync`,
      null,
      { params: httpParams }
    );
  }

  list(skip = 0, take = 20) {
    return this.http.get<{ total: number; data: any[] }>(
      `${this.apiUrl}/vacancy`,
      { params: { skip, take } as any }
    );
  }

  fetch(params: { statuses?: string; fromDate?: string; pagesize?: number }) {
    let httpParams = new HttpParams();
    if (params?.statuses) httpParams = httpParams.set('statuses', params.statuses);
    if (params?.fromDate) httpParams = httpParams.set('fromDate', params.fromDate);
    if (params?.pagesize) httpParams = httpParams.set('pagesize', String(params.pagesize));
    return this.http.get<any[]>(`${this.apiUrl}/vacancy/fetch`, { params: httpParams });
  }


  createJob(jobData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/jobs`, jobData);
  }

  getJobs(): Observable<Vacancy[]> {
    return this.http.get<Vacancy[]>(`${this.apiUrl}/jobs`);
  }

  findOne(id: string): Observable<Vacancy> {
    return this.http.get<Vacancy>(`${this.apiUrl}/jobs/${id}`);
  }

  updateJob(id: string, jobData: Partial<Vacancy>): Observable<Vacancy> {
    return this.http.patch<Vacancy>(`${this.apiUrl}/jobs/${id}`, jobData);
  }

  deleteJob(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/jobs/${id}`);
  }
}
