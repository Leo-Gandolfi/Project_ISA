import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResumeUiListItem } from '@resumes/types/ui/view-models';
import { ResumeService } from '@services/resume.service';
import { ResumeStatus } from '@resumes/types/domain/enums';
import { ResumesTable } from '@components/resumes-table/resumes-table';

@Component({
  selector: 'app-invalid-resumes',
  imports: [CommonModule, ResumesTable],
  templateUrl: './invalid-resumes.html',
  styleUrl: './invalid-resumes.scss'
})
export class InvalidResumes implements OnInit {
  invalidResumes: ResumeUiListItem[] = [];
  isLoading = true;

  constructor(
    private readonly resumeService: ResumeService
  ) { }

  ngOnInit(): void {
    this.loadResumes();
  }

  loadResumes() {
    this.isLoading = true;
    this.resumeService.getUiList({ page: 1, limit: 10, status: ResumeStatus.INVALIDO }).subscribe({
      next: (response) => {
        this.invalidResumes = response.data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error("Erro ao carregar currículos", error);
        this.isLoading = false;
      }
    })
  }

  handleDelete(): void {
    this.loadResumes();
  }
}
