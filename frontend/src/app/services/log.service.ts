import { Injectable } from "@angular/core";
import { AuditLogUiListScreenFiltersDto } from "../features/settings/types/ui/filters.dto";
import { Observable } from "rxjs";
import { PaginatedResponse } from "@shared/api/pagination";
import { AuditLogUiListItem } from "@settings/types/ui/view-models";
import { HttpClient, HttpParams } from "@angular/common/http";

@Injectable({
    providedIn: 'root',
})
export class LogService {
    private readonly apiUrl = '/api';

    constructor(private readonly http: HttpClient) { }

    getUiList(filters: AuditLogUiListScreenFiltersDto): Observable<PaginatedResponse<AuditLogUiListItem>> {
        let params = new HttpParams();

        if (filters) {
            if (filters.page !== undefined) params = params.set('page', filters.page.toString());
            if (filters.limit !== undefined) params = params.set('limit', filters.limit.toString());
            if (filters.order) params = params.set('order', filters.order);
        }

        return this.http.get<PaginatedResponse<AuditLogUiListItem>>(`${this.apiUrl}/logs/ui-list`, { params })
    }
}