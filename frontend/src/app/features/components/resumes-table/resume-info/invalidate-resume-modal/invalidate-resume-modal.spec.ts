import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvalidateResumeModal } from './invalidate-resume-modal';

describe('InvalidateResumeModal', () => {
  let component: InvalidateResumeModal;
  let fixture: ComponentFixture<InvalidateResumeModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvalidateResumeModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvalidateResumeModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
