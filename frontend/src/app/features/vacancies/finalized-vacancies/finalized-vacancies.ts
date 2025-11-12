import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Vacancy, VacancyService } from '../../../services/vacancy';
import { VacanciesTable } from '../../components/vacancies-table/vacancies-table';

@Component({
  selector: 'app-finalized-vacancies',
  imports: [CommonModule, VacanciesTable],
  templateUrl: './finalized-vacancies.html',
  styleUrl: './finalized-vacancies.scss',
})
export class FinalizedVacanciesComponent implements OnInit {
  finalizedVacancies: Vacancy[] = [];
  isLoading = true;

  constructor(private readonly vacancyService: VacancyService) {}

  ngOnInit(): void {
    this.loadVacancies();
  }

  loadVacancies(): void {
    this.isLoading = true;
    this.vacancyService.getJobs().subscribe({
      next: (data) => {
        this.finalizedVacancies = data.filter((vaga) => vaga.status === 'FINALIZADA');
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar vagas finalizadas', err);
        this.isLoading = false;
      },
    });
  }
}
