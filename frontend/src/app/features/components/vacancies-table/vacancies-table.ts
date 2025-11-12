import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { Vacancy, Requirement, VacancyService } from '../../../services/vacancy';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'app-vacancies-table',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    TooltipModule,
    AngularSvgIconModule
  ],
  templateUrl: './vacancies-table.html',
  styleUrl: './vacancies-table.scss',
  providers: []
})
export class VacanciesTable {
  vacancy: Vacancy | null = null;
  isLoading = true;
  isDeleteModalVisible = false;
  vacancyToDelete: Vacancy | null = null;
  visible: boolean = false;


  @Input() vacancies: Vacancy[] = [];
  @Input() loading: boolean = false;
  @Output() onDelete = new EventEmitter<void>();

  constructor(
    private readonly router: Router,
    private readonly vacancyService: VacancyService
  ) { }

  trackByVacancyId(index: number, vacancy: Vacancy): string {
    return vacancy.id;
  }

  formatRequirements(requirements: Requirement[]): string {
    if (!requirements || requirements.length === 0) {
      return 'Nenhum';
    }
    return requirements
      .map(req => `${req.requirement} (${req.requirement_type})`)
      .join('<br />');
  }

  editVacancy(vacancy: Vacancy): void {
    this.router.navigate(['/vagas/nova'], { queryParams: { id: vacancy?.id } });
  }

  openDeleteModal(vacancy: Vacancy): void {
    this.vacancyToDelete = vacancy;
    this.isDeleteModalVisible = true;
  }

  closeDeleteModal(): void {
    this.isDeleteModalVisible = false;
    this.vacancyToDelete = null;
  }

  confirmDelete(): void {
    if (!this.vacancyToDelete) return;

    this.vacancyService.deleteJob(this.vacancyToDelete.id).subscribe({
      next: () => {
        alert('Vaga excluída com sucesso!');
        this.onDelete.emit();
        this.closeDeleteModal();
      },
      error: () => {
        alert('Não foi possível excluir a vaga. Verifique os logs para mais detalhes.');
        this.closeDeleteModal();
      },
    });
  }

  deleteVacancy(vacancy: Vacancy) {
    console.log('ID da vaga a ser deletada:', vacancy.id);
    if (confirm('Tem certeza que deseja excluir esta vaga? Esta ação não pode ser desfeita.')) {
      this.vacancyService.deleteJob(vacancy.id).subscribe({
        next: () => {
          alert('Vaga excluída com sucesso!');
          this.onDelete.emit();
        },
        error: () => {
          alert('Não foi possível excluir a vaga. Verifique os logs para mais detalhes.');
        },
      });
    }
  }

  infoVacancy(vacancy: Vacancy) {
    this.router.navigate(['/vagas/info', vacancy.id]);
  }
}
