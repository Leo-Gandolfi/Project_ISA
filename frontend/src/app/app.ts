import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Sidebar } from "./features/sidebar/sidebar";
import { RouterModule } from "@angular/router";
import { Dashboard } from "./features/dashboard/dashboard";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, Sidebar, RouterModule, Dashboard],
  templateUrl: './app.html',
})
export class App {
  isSidebarCollapsed = false;

  onSidebarToggle(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }
}
