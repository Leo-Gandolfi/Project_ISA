import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DeleteResumeModal } from './delete-resume-modal/delete-resume-modal';
import { ResumeUiListItem } from '@resumes/types/ui/view-models';
import { ResumeService } from '@services/resume.service';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'app-resumes-table',
  standalone: true,
  imports: [
    CommonModule,
    DeleteResumeModal,
    AngularSvgIconModule
  ],
  templateUrl: './resumes-table.html',
  styleUrl: './resumes-table.scss'
})
export class ResumesTable {
  @Input() resumes: ResumeUiListItem[] = [];
  @Input() loading: boolean = false;

  @Output() onDelete = new EventEmitter<void>();

  isDeleteModalOpen = false;
  resumeToDelete: ResumeUiListItem | null = null;

  constructor(
    private readonly router: Router,
    private readonly resumeService: ResumeService
  ) { }

  trackByResumeId(index: number, resume: ResumeUiListItem): string {
    return resume.id;
  }

  openDeleteModal(resume: ResumeUiListItem) {
    this.resumeToDelete = resume;
    this.isDeleteModalOpen = true;
  }

  closeDeleteModal() {
    this.isDeleteModalOpen = false;
    this.resumeToDelete = null;
  }

  infoResume(resume: ResumeUiListItem) {
    this.router.navigate(['/curriculos/info', resume.id]);
  }

  editResume(resume: ResumeUiListItem) {
    this.router.navigate(['/curriculos/editar', resume.id])
  }

  deleteResume(resume: ResumeUiListItem) {
    this.resumeService.deleteResume(resume.id).subscribe({
      next: () => {
        alert("Currículo excluído com sucesso!");
        this.closeDeleteModal();
        this.onDelete.emit();
      },
      error: (error) => {
        console.error("Erro ao excluír currículo:", error);
        alert("Não foi possível excluir o currículo.");
      }
    })
  }
}
