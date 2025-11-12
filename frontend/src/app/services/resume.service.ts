import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { StandaloneResumeUploadRequest, UpdateResumeRequest } from "@resumes/types/api/requests";
import { DeleteResumeResponse, InvalidateResumeResponse, StandaloneResumeUploadResponse } from "@resumes/types/api/responses";
import { ResumeUiListScreenFiltersDto } from "@resumes/types/ui/filters.dto";
import { ResumeUiListItem, ResumeWithUrls } from "@resumes/types/ui/view-models";
import { Observable } from "rxjs";
import { PaginatedResponse } from "src/shared/api/pagination";

@Injectable({
    providedIn: 'root',
})
export class ResumeService {
    private readonly apiUrl = '/api';

    constructor(private readonly http: HttpClient) { }

    getUiList(filters: ResumeUiListScreenFiltersDto): Observable<PaginatedResponse<ResumeUiListItem>> {
        let params = new HttpParams();

        if (filters) {
            if (filters.page !== undefined) params = params.set('page', filters.page.toString());
            if (filters.limit !== undefined) params = params.set('limit', filters.limit.toString());
            if (filters.order) params = params.set('order', filters.order);
            if (filters.status) params = params.set('status', filters.status)
        }

        return this.http.get<PaginatedResponse<ResumeUiListItem>>(`${this.apiUrl}/resumes/ui-list`, { params });
    }

    getOne(id: string): Observable<ResumeWithUrls> {
        return this.http.get<ResumeWithUrls>(`${this.apiUrl}/resumes/${id}`);
    }

    uploadStandaloneResume(req: StandaloneResumeUploadRequest): Observable<StandaloneResumeUploadResponse> {
        const formData = new FormData();

        formData.append('fullName', req.fullName);
        formData.append('gender', req.gender);
        formData.append('birthDate', req.birthDate);
        formData.append('residence', req.residence);

        formData.append('experiences', JSON.stringify(req.experiences));
        formData.append('educations', JSON.stringify(req.educations));

        formData.append('file', req.file, req.file.name);

        return this.http.post<StandaloneResumeUploadResponse>(
            `${this.apiUrl}/resumes`,
            formData
        );
    }

    uploadResume() {

    }

    updateResume(req: UpdateResumeRequest): Observable<ResumeWithUrls> {
        const { id, file, ...rest } = req;
        const form = new FormData();

        const appendIfDefined = (key: string, value: unknown) => {
            if (value !== undefined && value !== null) {
                form.append(key, String(value));
            }
        };

        appendIfDefined('fullName', rest.fullName);
        appendIfDefined('gender', rest.gender);
        appendIfDefined('birthDate', rest.birthDate);
        appendIfDefined('residence', rest.residence);

        if (req.experiences !== undefined) {
            form.append('experiences', JSON.stringify(req.experiences));
        }
        if (req.educations !== undefined) {
            form.append('educations', JSON.stringify(req.educations));
        }

        if (file) {
            form.append('file', file, file.name);
        }

        return this.http.patch<ResumeWithUrls>(`${this.apiUrl}/resumes/${id}`, form);
    }

    invalidateResume(id: string): Observable<InvalidateResumeResponse> {
        return this.http.patch<InvalidateResumeResponse>(
            `${this.apiUrl}/resumes/${id}/invalidate`,
            {}
        );
    }

    deleteResume(id: string): Observable<DeleteResumeResponse> {
        return this.http.delete<DeleteResumeResponse>(
            `${this.apiUrl}/resumes/${id}`
        );
    }

    createReviewNote() {

    }

    updateReviewNote() {

    }

    deleteReviewNote() {

    }
}