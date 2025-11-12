import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-resume-screening',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  templateUrl: './resume-screening.html',
  styleUrl: './resume-screening.scss'
})
export class ResumeScreening {

  isChatVisible = false;

  vagas = [
    { title: 'Desenvolvedor Frontend', candidates: 282 },
    { title: 'Designer UI/UX', candidates: 150 },
    { title: 'Gerente de Projetos', candidates: 95 },
    { title: 'Analista de Dados', candidates: 120 },
    { title: 'Engenheiro de Software', candidates: 230 },
    { title: 'Especialista em Marketing Digital', candidates: 80 },
    { title: 'Desenvolvedor Backend', candidates: 200 }
  ];

  candidatos = [
    { name: 'João de Souza Almeida', adherence: 'Alta', score: 87 },
    { name: 'Maria Ferreira Santos', adherence: 'Média', score: 66 },
    { name: 'Carlos Alberto Lima', adherence: 'Baixa', score: 23 },
    { name: 'Fernanda Oliveira Costa', adherence: 'Alta', score: 92 },
    { name: 'Ricardo Martins da Silva', adherence: 'Média', score: 56 },
    { name: 'Tatiane Ribeiro dos Santos', adherence: 'Alta', score: 89 }
  ];

  aprovados = [
    { name: 'Rafael Almeida', adherence: 'Alta', score: 88 },
    { name: 'Maria Clara Santos', adherence: 'Média', score: 75 },
    { name: 'Carlos Alberto Ferreira', adherence: 'Alta', score: 95 }
  ];

  reprovados = [
    { name: 'Rosemeire Santos', adherence: 'Média', score: 66 },
    { name: 'Paula Costa', adherence: 'Baixa', score: 32 },
    { name: 'Lucas Almeida', adherence: 'Baixa', score: 41 }
  ];


  selectedVaga: any = this.vagas[1];
  selectedCandidato: any = this.candidatos[3];

  selectVaga(vaga: any) {
    this.selectedVaga = vaga;
  }

  selectCandidato(candidato: any) {
    this.selectedCandidato = candidato;
  }

  toggleChat(): void {
    this.isChatVisible = !this.isChatVisible;
  }

  getAdherenceClass(adherence: string) {
    switch (adherence) {
      case 'Alta': return 'alta';
      case 'Média': return 'media';
      case 'Baixa': return 'baixa';
      default: return '';
    }
  }
}