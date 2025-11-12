import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OngoingVacancies } from './ongoing-vacancies';

describe('OngoingVacancies', () => {
  let component: OngoingVacancies;
  let fixture: ComponentFixture<OngoingVacancies>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OngoingVacancies]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OngoingVacancies);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
