import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface StatCard {
  title: string;
  value: string;
  change: number;
  changeText: string;
  icon: string;
}

interface Interview {
  name: string;
  role: string;
  location: string;
  locationIcon: string;
  time: string;
  timeIcon: string;
  date: string;
  dateIcon: string;
}

interface Job {
  title: string;
  candidateCount: number;
  location: string;
  lastUpdate: string;
}

@Component({
  selector: 'app-resumo-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resumo-view.html',
  styleUrl: './resumo-view.scss'
})
export class ResumoView {

    statCards: StatCard[] = [
    {
      title: 'VAGAS ATIVAS',
      value: '12',
      change: 25,
      changeText: '3 novas esta semana',
      icon: 'business_center_blue'
    },
    {
      title: 'CANDIDATOS NOVOS',
      value: '215',
      change: 13,
      changeText: '156 novos essa semana',
      icon: 'person_purple'
    },
    {
      title: 'ENTREVISTAS AGENDADAS',
      value: '12',
      change: 10,
      changeText: '2 novas esta semana',
      icon: 'content_paste_search'
    },
    {
      title: 'CANDIDATOS APROVADOS',
      value: '8',
      change: -25,
      changeText: '4 novos esta semana',
      icon: 'finance_mode'
    }
  ];

  upcomingInterviews: Interview[] = [
    {
      name: 'João da Silva Almeida',
      role: 'Candidato à Desenvolvedor Pleno',
      location: 'Presencial, Jacto Matriz',
      locationIcon: 'location_on',
      time: '19:30',
      timeIcon: 'schedule',
      date: 'Hoje',
      dateIcon: 'event'
    },
    {
      name: 'Maria Clara Souza',
      role: 'Candidata à Designer Gráfico',
      location: 'Remoto, Microsoft Teams',
      locationIcon: 'videocam',
      time: '14:00',
      timeIcon: 'schedule',
      date: 'Amanhã',
      dateIcon: 'event'
    },
    {
      name: 'Pedro Henrique Lima',
      role: 'Candidato à Analista de Dados',
      location: 'Remoto, Google Meet',
      locationIcon: 'videocam',
      time: '10:00',
      timeIcon: 'schedule',
      date: 'Segunda-Feira',
      dateIcon: 'event'
    },
     {
      name: 'Ana Júlia Costa',
      role: 'Candidata à Gerente de Projetos',
      location: 'Presencial, Jacto Matriz',
      locationIcon: 'location_on',
      time: '11:00',
      timeIcon: 'schedule',
      date: 'Terça-Feira',
      dateIcon: 'event'
    }
  ];

  latestJobs: Job[] = [
    {
      title: 'Desenvolvedor Front-end',
      candidateCount: 283,
      location: 'Pompéia, SP',
      lastUpdate: 'Última atualização há 2 dias'
    },
    {
      title: 'Designer Gráfico',
      candidateCount: 150,
      location: 'Paulópolis, SP',
      lastUpdate: 'Última atualização há 1 dia'
    },
    {
      title: 'Gerente de Projetos',
      candidateCount: 95,
      location: 'Pompéia, SP',
      lastUpdate: 'Última atualização há 5 dias'
    },
    {
      title: 'Analista de Marketing',
      candidateCount: 120,
      location: 'Pompéia, SP',
      lastUpdate: 'Última atualização há 6 dias'
    }
  ];

}
