import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValidResumes } from './valid-resumes';

describe('ValidResumes', () => {
  let component: ValidResumes;
  let fixture: ComponentFixture<ValidResumes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ValidResumes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ValidResumes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
