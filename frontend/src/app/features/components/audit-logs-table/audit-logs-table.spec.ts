import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditLogsTable } from './audit-logs-table';

describe('AuditLogsTable', () => {
  let component: AuditLogsTable;
  let fixture: ComponentFixture<AuditLogsTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditLogsTable]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditLogsTable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
