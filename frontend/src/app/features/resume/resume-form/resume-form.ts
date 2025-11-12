import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { DividerModule } from 'primeng/divider';
import { ExperienceModal } from './experience-modal/experience-modal';
import { EducationModal } from './education-modal/education-modal';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist/types/src/display/api';
import { finalize, map } from 'rxjs';
import { ResumeEducationDto, ResumeExperienceDto } from '@resumes/types/api/requests';
import { ResumeWithUrls } from '@resumes/types/ui/view-models';
import { ResumeEducationForm, ResumeExperienceForm, ResumeWithUrlsForm } from '@resumes/types/ui/forms';
import { ResumeEducation, ResumeExperience } from '@resumes/types/domain/resume';
import { ModalMode } from '@shared/ui/modal';
import { ResumeService } from '@services/resume.service';
import { DatePickerModule } from 'primeng/datepicker';
import { AgentService } from '@services/agent.service';
import { ResumeExtractionLoadingModal } from './resume-extraction-loading-modal/resume-extraction-loading-modal';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'app-resume-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BreadcrumbModule,
    DividerModule,
    ExperienceModal,
    EducationModal,
    DatePickerModule,
    ResumeExtractionLoadingModal,
    AngularSvgIconModule
  ],
  templateUrl: './resume-form.html',
  styleUrl: './resume-form.scss'
})
export class ResumeForm implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('pdfThumbCanvas') pdfThumbCanvas?: ElementRef<HTMLCanvasElement>;

  resumeForm!: FormGroup;
  resumeFileControl = new FormControl<File | null>(null, { nonNullable: false, validators: [Validators.required] });
  items: MenuItem[] = [];
  pageTitle = 'Novo currículo';

  isDragOver = false;
  private file?: File;
  private filePreviewUrl: string | null = null;

  private resumeId: string | null = null;

  isPdf = false;
  previewReady = false;
  loadingPreview = false;
  isPreviewable = false;

  isEditMode = false;
  isSubmitting = false;
  isExperienceModalOpen = false;
  isEducationModalOpen = false;
  isResumeExtractionLoading = false;

  mode: ModalMode = 'create';

  selectedExperienceIndex: number | null = null;
  selectedExperience: Partial<ResumeExperienceDto> | null = null;
  selectedEducationIndex: number | null = null;
  selectedEducation: Partial<ResumeEducationDto> | null = null;

  private currentLoadId = 0;
  private sessionId = '';

  initialData: ResumeWithUrls | null = null;
  fetchedResume: ResumeWithUrls | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly resumeService: ResumeService,
    private readonly cdr: ChangeDetectorRef,
    private readonly agentService: AgentService,
  ) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.min.mjs';

    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state as { resumeData?: any };
    if (state?.resumeData) {
      this.initialData = state.resumeData;
    }
  }

  ngOnInit() {
    this.sessionId = crypto.randomUUID();

    this.items = [
      { label: 'Currículos', routerLink: ['/curriculos/validos'] },
      { label: this.pageTitle }
    ];

    this.resumeForm = this.fb.group({
      fullName: ['', Validators.required],
      gender: ['', Validators.required],
      birthDate: ['', Validators.required],
      residence: ['', Validators.required],

      experiences: this.fb.array([]),
      educations: this.fb.array([]),

      age: [''],
    });

    this.resumeId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!(this.initialData || this.resumeId);

    if (this.isEditMode) {
      this.pageTitle = 'Editar currículo';
      this.items[this.items.length - 1] = { label: this.pageTitle };

      if (this.initialData) {
        const dataForForm: ResumeWithUrlsForm = this.formatDatesForForm(this.initialData as ResumeWithUrls);
        this.patchForm(dataForForm);

        this.prepareExistingFilePreview(this.initialData);
      } else if (this.resumeId) {
        this.resumeService.getOne(this.resumeId).pipe(
          map((raw: ResumeWithUrls) => ({
            raw,
            form: this.formatDatesForForm(raw) as ResumeWithUrlsForm
          }))
        ).subscribe({
          next: ({ raw, form }) => {
            this.fetchedResume = raw;
            this.patchForm(form);
            this.prepareExistingFilePreview(raw);
          },
          error: (error) => {
            console.error('Erro ao buscar detalhes do currículo:', error);
          }
        });
      }
    }
  }

  get experiences(): FormArray<FormGroup> {
    return this.resumeForm.get('experiences') as FormArray<FormGroup>;
  }

  get educations(): FormArray<FormGroup> {
    return this.resumeForm.get('educations') as FormArray<FormGroup>;
  }

  get fileName(): string | undefined {
    return this.file?.name
      ?? this.initialData?.original_name
      ?? this.initialData?.file_name
      ?? this.fetchedResume?.original_name
      ?? this.fetchedResume?.file_name;
  }

  get hasFile(): boolean {
    return !!this.file || !!this.filePreviewUrl;
  }

  trackByIndex(index: number): number { return index; }

  private buildExperience(exp?: any) {
    return this.fb.group({
      title: [exp?.title || '', Validators.required],
      company: [exp?.company || '', Validators.required],
      start_date: [exp?.start_date || '', Validators.required],
      end_date: [exp?.end_date || null],
      description: [exp?.description || ''],
    });
  }

  private buildEducation(edc?: any) {
    return this.fb.group({
      program: [edc?.program || '', Validators.required],
      institution: [edc?.institution || '', Validators.required],
      start_date: [edc?.start_date || null],
      end_date: [edc?.end_date || null],
    });
  }

  patchForm(resume: any) {
    this.resumeForm.patchValue({
      fullName: resume.full_name || resume.fullName,
      gender: resume.gender,
      birthDate: resume.birth_date || resume.birthDate,
      residence: resume.residence,
      age: resume.age ?? '',
      locality: resume.locality ?? '',
    });

    this.experiences.clear();
    (resume.experiences || []).forEach((exp: any) => {
      this.experiences.push(this.buildExperience(exp));
    });

    this.educations.clear();
    (resume.educations || []).forEach((edc: any) => {
      this.educations.push(this.buildEducation(edc));
    });
  }

  onSubmit() {
    if (this.isSubmitting) return;

    if (this.resumeForm.invalid) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const v = this.resumeForm.value;

    const experiences = (v.experiences || []).map((e: any) => ({
      title: e.title,
      company: e.company,
      startDate: e.start_date,
      endDate: e.end_date || undefined,
      description: e.description || undefined,
    }));

    const educations = (v.educations || []).map((edc: any) => ({
      program: edc.program,
      institution: edc.institution,
      startDate: edc.start_date || undefined,
      endDate: edc.end_date || undefined,
    }));

    this.isSubmitting = true;

    if (this.isEditMode) {
      const resumeId =
        this.initialData?.id ??
        this.route.snapshot.paramMap.get('id');

      if (!resumeId) {
        console.error('ID do currículo não encontrado para update.');
        this.isSubmitting = false;
        alert('Não foi possível identificar o currículo para editar.');
        return;
      }

      this.resumeService.updateResume({
        id: resumeId,
        fullName: v.fullName,
        gender: v.gender,
        birthDate: this.toApiDate(v.birthDate),
        residence: v.residence,
        experiences,
        educations,
        file: this.file ?? undefined,
      })
        .pipe(finalize(() => { this.isSubmitting = false; }))
        .subscribe({
          next: () => {
            alert('Currículo atualizado com sucesso!');
            this.router.navigate(['/curriculos']);
          },
          error: (err) => {
            console.error('Erro ao atualizar currículo:', err);
            alert('Não foi possível atualizar o currículo.');
          },
        });

    } else {
      if (!this.file) {
        this.isSubmitting = false;
        alert('Por favor, anexe o arquivo do currículo.');
        return;
      }

      const payload = {
        fullName: v.fullName,
        gender: v.gender,
        birthDate: this.toApiDate(v.birthDate),
        residence: v.residence,
        experiences,
        educations,
        file: this.file,
      };

      this.resumeService.uploadStandaloneResume(payload)
        .pipe(finalize(() => { this.isSubmitting = false; }))
        .subscribe({
          next: () => {
            alert('Currículo enviado com sucesso!');
            this.router.navigate(['/curriculos']);
          },
          error: (err) => {
            console.error('Erro ao enviar currículo:', err);
            alert('Não foi possível enviar o currículo.');
          },
        });
    }
  }

  openCreateExperienceModal() {
    this.mode = 'create';
    this.isExperienceModalOpen = true;
  }

  openCreateEducationModal() {
    this.mode = 'create'
    this.isEducationModalOpen = true;
  }

  openEditExperienceModal(index: number) {
    this.mode = 'edit';
    this.selectedExperienceIndex = index;

    const g = this.experiences.at(index) as FormGroup;
    const v = g.getRawValue();

    this.selectedExperience = {
      title: v.title,
      company: v.company,
      startDate: v.start_date,
      endDate: v.end_date ?? undefined,
      description: v.description ?? undefined,
    };

    this.isExperienceModalOpen = true;
  }

  openEditEducationModal(index: number) {
    this.mode = 'edit';
    this.selectedEducationIndex = index;

    const g = this.educations.at(index) as FormGroup;
    const v = g.getRawValue();

    this.selectedEducation = {
      program: v.program,
      institution: v.institution,
      startDate: v.start_date,
      endDate: v.end_date ?? undefined,
    };

    this.isEducationModalOpen = true;
  }

  onDeleteIntent() {
    this.mode = 'delete';
  }

  onExperienceDeleted() {
    if (this.selectedExperienceIndex !== null) {
      this.experiences.removeAt(this.selectedExperienceIndex);
    }
    this.closeExperienceModal();
  }

  onEducationDeleted() {
    if (this.selectedEducationIndex !== null) {
      this.educations.removeAt(this.selectedEducationIndex);
    }
    this.closeEducationModal();
  }

  onDeleteCanceled() {
    this.mode = 'edit';
  }

  onExperienceSaved(dto: ResumeExperienceDto) {
    if (this.mode === 'edit' && this.selectedExperienceIndex !== null) {
      this.experiences.at(this.selectedExperienceIndex).patchValue({
        title: dto.title,
        company: dto.company,
        start_date: dto.startDate,
        end_date: dto.endDate ?? null,
        description: dto.description ?? '',
      });
    } else {
      const group = this.buildExperience({
        title: dto.title,
        company: dto.company,
        start_date: dto.startDate,
        end_date: dto.endDate ?? null,
        description: dto.description ?? '',
      });
      this.experiences.push(group);
    }

    this.isExperienceModalOpen = false;
    this.selectedExperienceIndex = null;
    this.selectedExperience = null;
  }

  onEducationSaved(dto: ResumeEducationDto) {
    if (this.mode === 'edit' && this.selectedEducationIndex !== null) {
      this.educations.at(this.selectedEducationIndex).patchValue({
        program: dto.program,
        institution: dto.institution,
        start_date: dto.startDate,
        end_date: dto.endDate ?? null,
      });
    } else {
      const group = this.buildEducation({
        program: dto.program,
        institution: dto.institution,
        start_date: dto.startDate,
        end_date: dto.endDate ?? null,
      });
      this.educations.push(group);
    }

    this.isEducationModalOpen = false;
    this.selectedEducationIndex = null;
    this.selectedEducation = null;
  }

  closeExperienceModal() {
    this.isExperienceModalOpen = false;
    this.mode = 'create';
    this.selectedExperienceIndex = null;
    this.selectedExperience = null;
  }

  closeEducationModal() {
    this.isEducationModalOpen = false;
    this.mode = 'create';
    this.selectedEducationIndex = null;
    this.selectedEducation = null;
  }

  openFileDialog() {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.currentLoadId++;

    const loadId = this.currentLoadId;
    const selected = input.files[0];

    this.file = selected;
    this.resumeFileControl.setValue(selected);
    this.resumeFileControl.updateValueAndValidity();

    this.filePreviewUrl = null;

    this.previewReady = false;
    this.loadingPreview = false;

    this.isPdf = selected.type === 'application/pdf';
    this.isPreviewable = this.isPdf;

    if (this.isPdf) {
      this.loadingPreview = true;

      setTimeout(() => {
        if (loadId !== this.currentLoadId) return;

        this.generatePdfThumbnail(selected, loadId);
      }, 0);
    }

    this.extractResumeDataFromAgent(selected);
  }

  private extractResumeDataFromAgent(file: File): void {
    this.isResumeExtractionLoading = true;

    this.agentService
      .uploadResume({
        file,
        sessionId: this.sessionId,
      })
      .pipe(
        finalize(() => {
          this.isResumeExtractionLoading = false;
        })
      )
      .subscribe({
        next: ({ sessionId, reply }) => {
          if (sessionId) {
            this.sessionId = sessionId;
          }

          const resumeData = reply?.resumeData;
          if (!resumeData) return;

          const mapped = this.mapAgentResumeToForm(resumeData);
          this.patchForm(mapped);
        },
        error: (error) => {
          console.error('Erro ao extrair dados do currículo via agente:', error);
        },
      });
  }

  private mapAgentResumeToForm(data: any): any {
    return {
      fullName: data.fullName,
      gender: data.gender,
      birthDate: data.birthDate,
      residence: data.residence,

      experiences: (data.experiences ?? []).map((e: any) => ({
        title: e.title,
        company: e.company,
        start_date: e.startDate,
        end_date: e.endDate || null,
        description: e.description || '',
      })),

      educations: (data.educations ?? []).map((ed: any) => ({
        program: ed.program,
        institution: ed.institution,
        start_date: ed.startDate || null,
        end_date: ed.endDate || null,
      })),
    };
  }

  private toApiDate(date: Date | undefined | null): string {
    if (!date) return '';
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
  }

  private async generatePdfThumbnail(file: File, loadId: number): Promise<void> {
    if (loadId !== this.currentLoadId) {
      return;
    }

    if (!this.pdfThumbCanvas) {
      console.error('Canvas element is not available.');
      this.loadingPreview = false;
      return;
    }

    const canvas = this.pdfThumbCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('2D context not available.');
      this.loadingPreview = false;
      return;
    }

    const TARGET_WIDTH = 493.75;
    const TARGET_HEIGHT = 643.82;

    const fileReader = new FileReader();

    fileReader.onload = async (e) => {
      try {
        const typedArray = new Uint8Array(e.target?.result as ArrayBuffer);

        const pdf: PDFDocumentProxy = await pdfjsLib.getDocument({
          data: typedArray,
          verbosity: pdfjsLib.VerbosityLevel.ERRORS
        }).promise;

        if (loadId !== this.currentLoadId) {
          return;
        }

        const page: PDFPageProxy = await pdf.getPage(1);

        const baseViewport = page.getViewport({ scale: 1 });

        const scaleX = TARGET_WIDTH / baseViewport.width;
        const scaleY = TARGET_HEIGHT / baseViewport.height;
        const finalScale = Math.min(scaleX, scaleY);

        const scaledViewport = page.getViewport({ scale: finalScale });

        canvas.width = TARGET_WIDTH;
        canvas.height = TARGET_HEIGHT;
        canvas.style.width = TARGET_WIDTH + 'px';
        canvas.style.height = TARGET_HEIGHT + 'px';

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);

        const offsetX = (TARGET_WIDTH - scaledViewport.width) / 2;
        const offsetY = (TARGET_HEIGHT - scaledViewport.height) / 2;

        ctx.save();
        ctx.translate(offsetX, offsetY);

        const renderTask = page.render({
          canvas,
          canvasContext: ctx,
          viewport: scaledViewport,
        });
        await renderTask.promise;

        ctx.restore();

        if (loadId === this.currentLoadId) {
          this.previewReady = true;
        }

      } catch (error) {
        console.error('Erro ao renderizar o preview do PDF:', error);

        if (loadId === this.currentLoadId) {
          this.previewReady = false;
        }

      } finally {
        if (loadId === this.currentLoadId) {
          this.loadingPreview = false;
        }
      }
    };

    fileReader.readAsArrayBuffer(file);
  }

  private prepareExistingFilePreview(data: ResumeWithUrls | null): void {
    if (!data) {
      this.filePreviewUrl = null;
      this.isPdf = false;
      this.isPreviewable = false;
      this.previewReady = false;
      this.loadingPreview = false;
      return;
    }

    this.filePreviewUrl = data.viewUrl || data.downloadUrl || null;

    this.isPdf =
      data.mime_type === 'application/pdf' ||
      ((this.filePreviewUrl ?? '').toLowerCase().endsWith('.pdf'));

    this.isPreviewable = !!this.filePreviewUrl && this.isPdf;

    this.cdr.detectChanges();

    if (this.isPreviewable) {
      this.loadingPreview = true;
      const loadId = ++this.currentLoadId;
      setTimeout(() => {
        if (loadId !== this.currentLoadId) return;
        this.generatePdfThumbnailFromUrl(this.filePreviewUrl!, loadId);
      }, 0);
    } else {
      this.previewReady = false;
      this.loadingPreview = false;
    }
  }

  private async generatePdfThumbnailFromUrl(url: string, loadId: number): Promise<void> {
    if (loadId !== this.currentLoadId) return;

    if (!this.pdfThumbCanvas) {
      console.error('Canvas element is not available.');
      this.loadingPreview = false;
      return;
    }

    const canvas = this.pdfThumbCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('2D context not available.');
      this.loadingPreview = false;
      return;
    }

    const TARGET_WIDTH = 493.75;
    const TARGET_HEIGHT = 643.82;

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
      canvas.style.width = TARGET_WIDTH + 'px';
      canvas.style.height = TARGET_HEIGHT + 'px';

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);

      const offsetX = (TARGET_WIDTH - viewport.width) / 2;
      const offsetY = (TARGET_HEIGHT - viewport.height) / 2;

      ctx.save();
      ctx.translate(offsetX, offsetY);

      await page.render({ canvas, canvasContext: ctx, viewport }).promise;

      ctx.restore();

      if (loadId === this.currentLoadId) {
        this.previewReady = true;
      }
    } catch (error) {
      console.error('Erro ao renderizar o preview do PDF (URL):', error);
      if (loadId === this.currentLoadId) this.previewReady = false;
    } finally {
      if (loadId === this.currentLoadId) this.loadingPreview = false;
    }
  }

  getCtrl(controlName: string) {
    return this.resumeForm.get(controlName);
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.getCtrl(controlName);
    return !!ctrl && ctrl.touched && ctrl.invalid;
  }

  showRequiredError(controlName: string): boolean {
    const ctrl = this.getCtrl(controlName);
    return !!ctrl && ctrl.touched && ctrl.hasError('required');
  }

  removeFile() {
    this.currentLoadId++;

    this.file = undefined;
    this.filePreviewUrl = null;

    this.resumeFileControl.setValue(null);
    this.resumeFileControl.updateValueAndValidity();

    this.isPdf = false;
    this.previewReady = false;
    this.loadingPreview = false;

    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }

  private toDate(value: string | Date | null | undefined): Date | null {
    if (!value) return null;

    return typeof value === 'string' ? new Date(value) : value;
  }

  private isoToBR(date: Date | null | undefined): string {
    if (!date) return '';

    const dd = String(date.getUTCDate()).padStart(2, '0');
    const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
    const yyyy = date.getUTCFullYear();

    return `${dd}/${mm}/${yyyy}`;
  }

  private formatDatesForForm(resume: ResumeWithUrls): ResumeWithUrlsForm {
    return {
      ...resume,

      birth_date: this.isoToBR(this.toDate(resume.birth_date)),

      experiences: (resume.experiences ?? []).map<ResumeExperienceForm>((e: ResumeExperience) => ({
        ...e,
        start_date: this.isoToBR(this.toDate(e.start_date)),
        end_date: e.end_date ? this.isoToBR(this.toDate(e.end_date)) : undefined,
      })),

      educations: (resume.educations ?? []).map<ResumeEducationForm>((ed: ResumeEducation) => ({
        ...ed,
        start_date: ed.start_date ? this.isoToBR(this.toDate(ed.start_date)) : undefined,
        end_date: ed.end_date ? this.isoToBR(this.toDate(ed.end_date)) : undefined,
      })),
    };
  }
}
