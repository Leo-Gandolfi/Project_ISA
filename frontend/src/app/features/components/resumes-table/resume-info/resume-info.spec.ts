import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumeInfo } from './resume-info';

describe('ResumeInfo', () => {
  let component: ResumeInfo;
  let fixture: ComponentFixture<ResumeInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumeInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResumeInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
