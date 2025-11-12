import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VacanciesTable } from './vacancies-table';

describe('VacanciesTable', () => {
  let component: VacanciesTable;
  let fixture: ComponentFixture<VacanciesTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VacanciesTable]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VacanciesTable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
