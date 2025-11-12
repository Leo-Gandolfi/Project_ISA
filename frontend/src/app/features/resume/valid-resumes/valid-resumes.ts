import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ResumeUiListItem } from '@resumes/types/ui/view-models';
import { ResumeService } from '@services/resume.service';
import { ResumeStatus } from '@resumes/types/domain/enums';
import { ResumesTable } from '@components/resumes-table/resumes-table';

@Component({
  selector: 'app-valid-resumes',
  imports: [CommonModule, ResumesTable],
  templateUrl: './valid-resumes.html',
  styleUrl: './valid-resumes.scss'
})
export class ValidResumes implements OnInit {
  validResumes: ResumeUiListItem[] = [];
  isLoading = true;

  constructor(
    private readonly resumeService: ResumeService
  ) {}

  ngOnInit(): void {
    this.loadResumes();
  }

  loadResumes() {
    this.isLoading = true;
    this.resumeService.getUiList({ page: 1, limit: 10, status: ResumeStatus.VALIDO }).subscribe({
      next: (response) => {
        this.validResumes = response.data;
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
