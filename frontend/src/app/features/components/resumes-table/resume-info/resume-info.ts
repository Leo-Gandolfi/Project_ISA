import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { DividerModule } from 'primeng/divider';
import { MenuItem } from 'primeng/api';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist/types/src/display/api';
import { InvalidateResumeModal } from './invalidate-resume-modal/invalidate-resume-modal';
import { ResumeWithUrls } from '@resumes/types/ui/view-models';
import { ResumeEducation, ResumeExperience } from '@resumes/types/domain/resume';
import { ResumeService } from '@services/resume.service';

@Component({
  selector: 'app-resume-info',
  imports: [CommonModule, BreadcrumbModule, DividerModule, InvalidateResumeModal],
  templateUrl: './resume-info.html',
  styleUrl: './resume-info.scss'
})
export class ResumeInfo implements OnInit {
  @ViewChild('pdfThumbCanvas') pdfThumbCanvas?: ElementRef<HTMLCanvasElement>;

  resume: ResumeWithUrls | null = null;
  items: MenuItem[] = [];
  isLoading = false;

  fileName = '';
  filePreviewUrl: string | null = null;
  isPreviewable = false;
  loadingPreview = false;
  previewReady = false;
  private currentLoadId = 0;

  experiences: ResumeExperience[] = [];
  educations: ResumeEducation[] = [];

  isInvalidateModalOpen = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly resumeService: ResumeService,
    private readonly router: Router
  ) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.min.mjs';
  }

  ngOnInit(): void {
    const resumeId = this.route.snapshot.paramMap.get('id');
    if (!resumeId) return;

    this.isLoading = true;

    this.resumeService.getOne(resumeId).subscribe({
      next: (data) => {
        this.applyResume(data);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao buscar detalhes do currículo:', error);
        this.isLoading = false;
      }
    });
  }

  applyResume(data: ResumeWithUrls): void {
    this.resume = data;

    this.items = [
      { label: 'Currículos', routerLink: ['/curriculos/validos'] },
      { label: this.resume.full_name }
    ];

    this.fileName = this.resume.original_name || this.resume.file_name || 'arquivo';
    this.filePreviewUrl = this.resume.viewUrl || this.resume.downloadUrl || null;

    const isPdfMime = this.resume.mime_type === 'application/pdf';
    const looksPdfByUrl = (this.filePreviewUrl ?? '').toLowerCase().endsWith('.pdf');
    this.isPreviewable = !!this.filePreviewUrl && (isPdfMime || looksPdfByUrl);

    this.experiences = this.resume.experiences ?? [];
    this.educations = this.resume.educations ?? [];

    this.tryRenderThumb();
  }

  trackByIndex(index: number): number { return index; }

  private tryRenderThumb(): void {
    if (!this.isPreviewable || !this.filePreviewUrl) {
      this.previewReady = false;
      this.loadingPreview = false;
      return;
    }

    if (!this.pdfThumbCanvas) {
      setTimeout(() => this.tryRenderThumb(), 0);
      return;
    }

    this.renderPdfThumb(this.filePreviewUrl, ++this.currentLoadId);
  }

  private async renderPdfThumb(url: string, loadId: number): Promise<void> {
    const canvasRef = this.pdfThumbCanvas;
    if (!canvasRef) return;

    const canvas = canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const TARGET_WIDTH = 493.75;
    const TARGET_HEIGHT = 643.82;

    this.loadingPreview = true;
    this.previewReady = false;

    try {
      const resp = await fetch(url, { credentials: 'omit', cache: 'no-store' });
      const data = await resp.arrayBuffer();

      const pdf: PDFDocumentProxy = await pdfjsLib.getDocument({
        data,
        verbosity: pdfjsLib.VerbosityLevel.ERRORS,
        disableAutoFetch: true,
        disableStream: true,
      }).promise;

      if (loadId !== this.currentLoadId) return;

      const page: PDFPageProxy = await pdf.getPage(1);
      const baseViewport = page.getViewport({ scale: 1 });

      const scaleX = TARGET_WIDTH / baseViewport.width;
      const scaleY = TARGET_HEIGHT / baseViewport.height;
      const finalScale = Math.min(scaleX, scaleY);
      const viewport = page.getViewport({ scale: finalScale });

      canvas.width = TARGET_WIDTH;
      canvas.height = TARGET_HEIGHT;
      canvas.style.width = `${TARGET_WIDTH}px`;
      canvas.style.height = `${TARGET_HEIGHT}px`;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);

      const offsetX = (TARGET_WIDTH - viewport.width) / 2;
      const offsetY = (TARGET_HEIGHT - viewport.height) / 2;

      ctx.save();
      ctx.translate(offsetX, offsetY);

      const renderTask = page.render({
        canvas,
        canvasContext: ctx,
        viewport: viewport,
      });
      await renderTask.promise;

      ctx.restore();

      if (loadId === this.currentLoadId) {
        this.previewReady = true;
      }
    } catch (error) {
      console.error('Erro ao renderizar o preview do PDF:', error);
      if (loadId === this.currentLoadId) this.previewReady = false;
    } finally {
      if (loadId === this.currentLoadId) this.loadingPreview = false;
    }
  }

  openInvalidateModal() {
    this.isInvalidateModalOpen = true;
  }

  closeInvalidateModal() {
    this.isInvalidateModalOpen = false;
  }

  editResume(): void {
    if (!this.resume?.id) return;

    const resumeCopy = this.resume

    this.router.navigate(['/curriculos/editar', this.resume.id], {
      state: { resumeData: resumeCopy }
    });
  }

  invalidateResume(): void {
    this.resumeService.invalidateResume(this.resume!.id).subscribe({
      next: (res) => {
        alert(res.message);
        this.closeInvalidateModal();
        this.router.navigate(['/curriculos']);
      },
      error: (error) => {
        console.error("Erro ao invalidar currículo:", error);
        alert("Não foi possível invalidar o currículo.");
      }
    })
  }
}
