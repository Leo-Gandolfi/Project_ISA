import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalizedVacancies } from './finalized-vacancies';

describe('FinalizedVacancies', () => {
  let component: FinalizedVacancies;
  let fixture: ComponentFixture<FinalizedVacancies>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinalizedVacancies]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinalizedVacancies);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
