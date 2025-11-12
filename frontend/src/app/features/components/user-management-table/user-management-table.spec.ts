import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserManagementTable } from './user-management-table';

describe('UserManagementTable', () => {
  let component: UserManagementTable;
  let fixture: ComponentFixture<UserManagementTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserManagementTable]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserManagementTable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
