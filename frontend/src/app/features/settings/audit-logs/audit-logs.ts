import { Component, OnInit } from '@angular/core';
import { AuditLogsTable } from '@components/audit-logs-table/audit-logs-table';
import { LogService } from '@services/log.service';
import { AuditLogUiListItem } from '@settings/types/ui/view-models';

@Component({
  selector: 'app-audit-logs',
  imports: [AuditLogsTable],
  templateUrl: './audit-logs.html',
  styleUrl: './audit-logs.scss'
})
export class AuditLogs implements OnInit {
  auditLogs: AuditLogUiListItem[] = [];
  isLoading = true;

  constructor(
    private readonly logService: LogService
  ) { }

  ngOnInit(): void {
    this.loadAuditLogs();
  }

  loadAuditLogs() {
    this.isLoading = true;

    this.logService.getUiList({ page: 1, limit: 10 }).subscribe({
      next: (response) => {
        this.auditLogs = response.data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error("Erro ao carregar registros de auditoria", error);
        this.isLoading = false;
      }
    })
  }
}
