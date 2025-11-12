import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EducationModal } from './education-modal';

describe('EducationModal', () => {
  let component: EducationModal;
  let fixture: ComponentFixture<EducationModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EducationModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EducationModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
