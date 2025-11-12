import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Vacancy, VacancyService } from '../../../services/vacancy';
import { VacanciesTable } from '../../components/vacancies-table/vacancies-table';

@Component({
  selector: 'app-ongoing-vacancies',
  standalone: true,
  imports: [CommonModule, VacanciesTable],
  templateUrl: './ongoing-vacancies.html',
  styleUrl: './ongoing-vacancies.scss'
})
export class OngoingVacancies implements OnInit { 
  ongoingVacancies: Vacancy[] = [];
  isLoading = true;

  constructor(private readonly vacancyService: VacancyService) {}

  ngOnInit(): void {
     this.loadVacancies();
  }

  loadVacancies(): void {
    this.isLoading = true;
    this.vacancyService.getJobs().subscribe({
      next: (data) => {
        this.ongoingVacancies = data.filter(vaga => vaga.status === 'EM_ANDAMENTO');
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar vagas', err);
        this.isLoading = false;
      }
    });
  }

  handleDelete(): void {
    console.log('Exclusão detectada. Recarregando a lista de vagas...');
    this.loadVacancies();
  }

  handleEdit(vacancy: Vacancy): void {
    console.log('Editar vaga:', vacancy);
  }

  handleInfo(vacancy: Vacancy): void {
    console.log('Ver informações da vaga:', vacancy);
  }
}

