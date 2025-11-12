import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvalidResumes } from './invalid-resumes';

describe('InvalidResumes', () => {
  let component: InvalidResumes;
  let fixture: ComponentFixture<InvalidResumes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvalidResumes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvalidResumes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
