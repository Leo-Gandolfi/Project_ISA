import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'app-invalidate-resume-modal',
  standalone: true,
  imports: [CommonModule, AngularSvgIconModule],
  templateUrl: './invalidate-resume-modal.html',
  styleUrl: './invalidate-resume-modal.scss'
})
export class InvalidateResumeModal {
  @Input() isOpen = false;

  @Output() closed = new EventEmitter<void>();
  @Output() invalidated = new EventEmitter<void>();

  cancelInvalidate(): void {
    this.closed.emit();
  }

  confirmInvalidate(): void {
    this.invalidated.emit();
  }
}
