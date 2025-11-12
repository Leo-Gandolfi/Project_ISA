import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Requirement, Vacancy, VacancyService } from '@services/vacancy';
import { CommonModule } from '@angular/common';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';

@Component({
  selector: 'app-vacancy-info',
  imports: [CommonModule, RouterModule, BreadcrumbModule],
  templateUrl: './vacancy-info.html',
  styleUrl: './vacancy-info.scss',
})
export class VacancyInfoComponent implements OnInit {
  vacancy: Vacancy | null = null;
  isLoading = true;

  items: MenuItem[] = [];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly vacancyService: VacancyService,
    private readonly router: Router
  ) { }

  ngOnInit(): void {
    const vacancyId = this.route.snapshot.paramMap.get('id');

    if (vacancyId) {
      this.vacancyService.findOne(vacancyId).subscribe({
        next: (data) => {
          this.applyVacancy(data);
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erro ao buscar detalhes da vaga:', err);
          this.isLoading = false;
        },
      });
    }
  }

  get requiredRequirements(): Requirement[] {
    return this.vacancy?.requirements?.filter((r) => r.requirement_type === 'OBRIGATORIO') || [];
  }

  get desirableRequirements(): Requirement[] {
    return this.vacancy?.requirements?.filter((r) => r.requirement_type === 'DESEJAVEL') || [];
  }

  applyVacancy(data: any) {
    this.vacancy = data;

    this.items = [
      { label: 'Vagas', routerLink: ['/vagas'] },
      { label: this.vacancy?.title }
    ];
  }

  applyForVacancy(): void {
    if (!this.vacancy) return;

    this.router.navigate(['/candidaturas', 'nova', this.vacancy.id]);
  }

  editVacancy(): void {
    this.router.navigate(['/vagas/nova'], { queryParams: { id: this.vacancy?.id } });
  }

  pauseVacancy(): void {
    if (!this.vacancy) return;
    const newStatus = this.vacancy.status === 'EM_ANDAMENTO' ? 'PAUSADA' : 'EM_ANDAMENTO';

    this.vacancyService.updateJob(this.vacancy.id, { status: newStatus }).subscribe(() => {
      const route = newStatus === 'PAUSADA' ? '/vagas/pausada' : '/vagas/em-andamento';
      this.router.navigate([route]);
    });
  }

  deleteVacancy(): void {
    if (confirm('Tem certeza que deseja excluir esta vaga? Esta ação não pode ser desfeita.')) {
      this.vacancyService.deleteJob(this.vacancy!.id).subscribe(() => {
        this.router.navigate(['/vagas']);
      });
    }
  }

  duplicateVacancy(): void {
    const { id, created_at, updated_at, ...vacancyCopy } = this.vacancy!;
    vacancyCopy.status = 'EM_ANDAMENTO';

    this.router.navigate(['/vagas/nova'], { state: { vacancyData: vacancyCopy } });
  }
}

