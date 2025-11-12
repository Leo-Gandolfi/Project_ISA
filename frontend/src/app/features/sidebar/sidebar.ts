import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AngularSvgIconModule } from 'angular-svg-icon';

interface MenuItem {
  id: string;
  icon: string;
  label: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterModule, AngularSvgIconModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {
  @Input() isSidebarCollapsed = false;
  @Output() toggleSidebar = new EventEmitter<void>(); 

  activeItem: string = 'dashboard';

  toggleIcon = {
    icon: 'assets/icons/right_panel_open.svg',
    label: 'Alternar menu lateral'
  };

  navItems: MenuItem[] = [
    {
      id: 'dashboard',
      icon: 'assets/icons/dashboard.svg',
      label: 'Dashboard',
    },
    {
      id: 'vagas',
      icon: 'assets/icons/business_center.svg',
      label: 'Vagas',
    },
    {
      id: 'curriculos',
      icon: 'assets/icons/resume-file-sidebar.svg',
      label: 'Currículos',
    },
    {
      id: 'entrevistas',
      icon: 'assets/icons/content_paste_search.svg',
      label: 'Entrevistas',
    },
    {
      id: 'candidatos',
      icon: 'assets/icons/person.svg',
      label: 'Candidatos',
    },
    {
      id: 'configuracoes',
      icon: 'assets/icons/settings.svg',
      label: 'Configurações',
    },
  ];

  logoutIcon = {
    icon: 'assets/icons/logout.svg',
    label: 'Encerrar sessão'
  };

  onToggleSidebar(event: Event): void {
    event.preventDefault();
    this.toggleSidebar.emit();
  }

  setActiveItem(itemId: string): void {
    this.activeItem = itemId;
  }
}