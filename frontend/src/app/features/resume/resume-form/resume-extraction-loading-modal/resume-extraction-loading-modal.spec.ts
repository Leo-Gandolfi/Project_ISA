import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumeExtractionLoadingModal } from './resume-extraction-loading-modal';

describe('ResumeExtractionLoadingModal', () => {
  let component: ResumeExtractionLoadingModal;
  let fixture: ComponentFixture<ResumeExtractionLoadingModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumeExtractionLoadingModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResumeExtractionLoadingModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
