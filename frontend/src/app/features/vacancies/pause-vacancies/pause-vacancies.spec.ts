import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PauseVacancies } from './pause-vacancies';

describe('PauseVacancies', () => {
  let component: PauseVacancies;
  let fixture: ComponentFixture<PauseVacancies>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PauseVacancies]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PauseVacancies);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
