import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteResumeModal } from './delete-resume-modal';

describe('DeleteResumeModal', () => {
  let component: DeleteResumeModal;
  let fixture: ComponentFixture<DeleteResumeModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteResumeModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteResumeModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
