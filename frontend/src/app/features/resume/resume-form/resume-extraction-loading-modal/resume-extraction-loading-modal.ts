import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-resume-extraction-loading-modal',
  imports: [CommonModule],
  templateUrl: './resume-extraction-loading-modal.html',
  styleUrl: './resume-extraction-loading-modal.scss'
})
export class ResumeExtractionLoadingModal {
  @Input() visible = false;
}
