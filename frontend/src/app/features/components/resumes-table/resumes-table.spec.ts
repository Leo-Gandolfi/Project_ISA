import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumesTable } from './resumes-table';

describe('ResumesTable', () => {
  let component: ResumesTable;
  let fixture: ComponentFixture<ResumesTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumesTable]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResumesTable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
