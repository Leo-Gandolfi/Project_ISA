import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ResumeUiListItem } from '@resumes/types/ui/view-models';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'app-delete-resume-modal',
  imports: [CommonModule, AngularSvgIconModule],
  templateUrl: './delete-resume-modal.html',
  styleUrl: './delete-resume-modal.scss'
})
export class DeleteResumeModal {
  @Input() isOpen = false;
  @Input() resume: ResumeUiListItem | null = null;

  @Output() closed = new EventEmitter<void>();
  @Output() deleted = new EventEmitter<ResumeUiListItem>();

  cancelDelete(): void {
    this.closed.emit();
  }

  confirmDelete(): void {
    if (this.resume) {
      this.deleted.emit(this.resume);
    }
  }
}
