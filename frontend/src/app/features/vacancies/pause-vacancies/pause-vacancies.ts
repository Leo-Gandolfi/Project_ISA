import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Vacancy, VacancyService } from '../../../services/vacancy';
import { VacanciesTable } from '../../components/vacancies-table/vacancies-table';

@Component({
  selector: 'app-pause-vacancies',
  imports: [CommonModule, VacanciesTable],
  templateUrl: './pause-vacancies.html',
  styleUrl: './pause-vacancies.scss',
})
export class PauseVacanciesComponent implements OnInit {
  pauseVacancies: Vacancy[] = [];
  isLoading = true;

  constructor(private readonly vacancyService: VacancyService) {}

  ngOnInit(): void {
    this.loadVacancies();
  }

  loadVacancies(): void {
    this.isLoading = true;
    this.vacancyService.getJobs().subscribe({
      next: (data) => {
        this.pauseVacancies = data.filter((vaga) => vaga.status === 'PAUSADA');
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar vagas finalizadas', err);
        this.isLoading = false;
      },
    });
  }
}
