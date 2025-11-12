import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { AuditLogUiListItem } from '@settings/types/ui/view-models';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'app-audit-logs-table',
  imports: [CommonModule, AngularSvgIconModule],
  templateUrl: './audit-logs-table.html',
  styleUrl: './audit-logs-table.scss'
})
export class AuditLogsTable {
  @Input() auditLogs: AuditLogUiListItem[] = [];
  @Input() loading: boolean = false;

  trackByAuditLogId(index: number, auditLog: AuditLogUiListItem): string {
    return auditLog.id;
  }
}
