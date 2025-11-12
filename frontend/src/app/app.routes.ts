import { Routes } from '@angular/router';
import { Dashboard } from './features/dashboard/dashboard';
import { VacanciesComponent } from './features/vacancies/vacancies';
import { Resume } from './features/resume/resume';
import { Interviews } from './features/interviews/interviews';
import { Candidates } from './features/candidates/candidates';
import { Reports } from './features/reports/reports';
import { Settings } from './features/settings/settings';
import { DiagramaView } from './features/dashboard/diagrama-view/diagrama-view';
import { ResumoView } from './features/dashboard/resumo-view/resumo-view';
import { VacancyForm } from './features/vacancies/vacancy-form/vacancy-form';
import { OngoingVacancies } from './features/vacancies/ongoing-vacancies/ongoing-vacancies';
import { VacancyInfoComponent } from './features/components/vacancies-table/vacancy-info/vacancy-info';
import { PauseVacanciesComponent } from './features/vacancies/pause-vacancies/pause-vacancies';
import { FinalizedVacanciesComponent } from './features/vacancies/finalized-vacancies/finalized-vacancies';
import { ResumeForm } from './features/resume/resume-form/resume-form';
import { ValidResumes } from './features/resume/valid-resumes/valid-resumes';
import { InvalidResumes } from './features/resume/invalid-resumes/invalid-resumes';
import { ResumeInfo } from './features/components/resumes-table/resume-info/resume-info';
import { UserManagement } from './features/settings/user-management/user-management';
import { AccessRestrictions } from './features/settings/access-restrictions/access-restrictions';
import { AuditLogs } from './features/settings/audit-logs/audit-logs';
import { ResumeScreening } from './features/resume-screening/resume-screening';

export const routes: Routes = [
  {
    path: 'dashboard',
    component: Dashboard,
    children: [
      { path: '', redirectTo: 'resumo', pathMatch: 'full' },
      { path: 'resumo', component: ResumoView },
      { path: 'diagrama', component: DiagramaView }
    ]
  },
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },

  { path: 'vagas/nova', component: VacancyForm },
  { path: 'vagas/info/:id', component: VacancyInfoComponent },


  {
    path: 'vagas',
    component: VacanciesComponent,
    children: [
      { path: '', redirectTo: 'em-andamento', pathMatch: 'full' },
      { path: 'em-andamento', component: OngoingVacancies },
      { path: 'pausada', component: PauseVacanciesComponent },
      { path: 'finalizada', component: FinalizedVacanciesComponent },
      { path: 'triagem-de-curriculos', component: ResumeScreening }
    ]
  },
  
  { 
    path: 'curriculos', 
    component: Resume,
    children: [
      { path: '', redirectTo: 'validos', pathMatch: 'full' },
      { path: 'validos', component: ValidResumes },
      { path: 'invalidos', component: InvalidResumes }
    ]
  },

  { path: 'curriculos/novo', component: ResumeForm },
  { path: 'curriculos/info/:id', component: ResumeInfo },
  { path: 'curriculos/editar/:id', component: ResumeForm },

  { path: 'entrevistas', component: Interviews },
  { path: 'candidatos', component: Candidates },
  { path: 'relatorios', component: Reports },

  { 
    path: 'configuracoes', 
    component: Settings,
    children: [
      { path: '', redirectTo: 'gestao-de-usuarios', pathMatch: 'full' },
      { path: 'gestao-de-usuarios', component: UserManagement },
      { path: 'restricoes-de-acesso', component: AccessRestrictions },
      { path: 'registros-de-auditoria', component: AuditLogs }
    ]
  },

  { path: '**', redirectTo: 'dashboard' }

];