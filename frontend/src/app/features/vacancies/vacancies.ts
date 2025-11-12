import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { VacancyService } from '../../services/vacancy';

@Component({
  selector: 'app-vacancies',
  standalone: true,
  imports: [CommonModule, RouterModule, AngularSvgIconModule],
  templateUrl: './vacancies.html',
  styleUrl: './vacancies.scss',
})
export class VacanciesComponent {
  loading = false;
  msg = '';
  vacancies: any[] = [];

  constructor(private readonly vacanciesApi: VacancyService) {}

  onSync() {
    this.loading = true;
    this.msg = '';
    console.log('[FRONT] Disparando /api/vacancy/sync');

    this.vacanciesApi
      .sync({
        statuses: 'open',
        fromDate: '2025-10-01T00:00:00',
        pagesize: 3,
      })
      .subscribe({
        next: (res) => {
          console.log('[FRONT] Sync OK', res);
          this.msg = `✅ Sincronização concluída: ${res.upserts} vaga(s) atualizadas.`;
          this.listFromDb();
        },
        error: (err) => {
          console.error('[FRONT] Sync ERRO', err);
          this.msg = '❌ Erro ao sincronizar vagas.';
        },
        complete: () => (this.loading = false),
      });
  }

  listFromDb() {
    this.vacanciesApi.list(0, 10).subscribe({
      next: (r) => {
        console.log('[FRONT] Lista do banco', r);
        this.vacancies = r.data ?? [];
        if (!this.vacancies.length) {
          this.msg += ' Nenhuma vaga encontrada na tabela Job.';
        }
      },
      error: (e) => console.error('[FRONT] List ERRO', e),
    });
  }
}
