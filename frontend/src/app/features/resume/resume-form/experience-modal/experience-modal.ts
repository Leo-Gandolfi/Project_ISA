import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalMode } from '@shared/ui/modal';
import { ResumeExperienceDto } from '@resumes/types/api/requests';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DatePickerModule } from 'primeng/datepicker';

@Component({
  selector: 'app-experience-modal',
  standalone: true,
  imports: [CommonModule, AngularSvgIconModule, ReactiveFormsModule, DatePickerModule],
  templateUrl: './experience-modal.html',
  styleUrl: './experience-modal.scss'
})
export class ExperienceModal implements OnInit, OnChanges {
  @Input() isOpen = false;
  @Input() mode: ModalMode = 'create';
  @Input() experience: Partial<ResumeExperienceDto> | null = null;

  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<ResumeExperienceDto>();
  @Output() deleteIntent = new EventEmitter<void>();
  @Output() deleted = new EventEmitter<void>();
  @Output() deleteCanceled = new EventEmitter<void>();

  requestDelete() { this.deleteIntent.emit(); }
  confirmDelete() { this.deleted.emit(); }
  cancelDelete() { this.deleteCanceled.emit(); }

  experienceForm!: FormGroup;

  dateFormat: 'dd/mm/yy' | 'mm/yy' = 'dd/mm/yy';

  datePickerView: 'date' | 'month' = 'date';

  constructor(private readonly fb: FormBuilder) { }

  ngOnInit(): void {
    this.experienceForm = this.fb.group({
      title: ['', [Validators.required]],
      company: ['', [Validators.required]],
      period: [null as Date[] | null, [Validators.required]],
    });
    this.syncFormWithInputs();
  }

  ngOnChanges(_: SimpleChanges): void {
    if (this.experienceForm) this.syncFormWithInputs();
  }

  private syncFormWithInputs() {
    if (this.mode === 'edit' && this.experience) {
      this.syncDateFormatFromApi(this.experience.startDate, this.experience.endDate);

      const start = this.parseApiDate(this.experience.startDate ?? '');
      const end = this.parseApiDate(this.experience.endDate ?? '');

      const period: Date[] | null =
        start && end ? [start, end]
          : start ? [start]
            : null;

      this.experienceForm.patchValue(
        {
          title: this.experience.title ?? '',
          company: this.experience.company ?? '',
          period,
        },
        { emitEvent: false }
      );
    } else if (this.mode === 'create') {
      this.dateFormat = 'dd/mm/yy';
      this.datePickerView = 'date';

      this.experienceForm.reset(
        { title: '', company: '', period: null },
        { emitEvent: false }
      );
    }
  }

  closeModal() { this.closed.emit(); }

  onSave() {
    if (this.experienceForm.invalid) {
      this.experienceForm.markAllAsTouched();
      return;
    }

    const { title, company, period } = this.experienceForm.getRawValue();

    const [start, end] = period ?? [];

    const startDate = this.toApiDate(start);
    const endDate = end ? this.toApiDate(end) : '';

    const dto: ResumeExperienceDto = {
      title,
      company,
      startDate,
      ...(endDate ? { endDate } : {}),
    };

    this.saved.emit(dto);
  }

  onDelete() { this.deleted.emit(); }

  get titleText(): string {
    switch (this.mode) {
      case 'create': return 'Nova experiência';
      case 'edit': return 'Editar experiência';
      case 'delete': return 'Remover experiência';
    }
  }

  private detectDateFormat(value: string): 'dd/mm/yy' | 'mm/yy' | null {
    if (/^\d{2}\/\d{2}\/(\d{4})$/.test(value)) return 'dd/mm/yy';

    if (/^\d{2}\/(\d{4})$/.test(value)) return 'mm/yy';

    return null;
  }

  private syncDateFormatFromApi(start?: string | null, end?: string | null): void {
    const apiDateValues = [start, end].filter(
      (value): value is string => !!value && value.trim().length > 0
    );

    if (!apiDateValues.length) {
      this.dateFormat = 'dd/mm/yy';
      this.datePickerView = 'date';
      return;
    }

    const referenceDate = apiDateValues[0].trim();

    const detected = this.detectDateFormat(referenceDate) ?? 'dd/mm/yy';

    this.dateFormat = detected;
    this.datePickerView = detected === 'mm/yy' ? 'month' : 'date';
  }

  private parseApiDate(value?: string | null): Date | null {
    if (!value) return null;

    const trimmed = value.trim();
    if (!trimmed) return null;

    const fullMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (fullMatch) {
      const day = parseInt(fullMatch[1], 10);
      const month = parseInt(fullMatch[2], 10);
      const year = parseInt(fullMatch[3], 10);

      if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) return null;

      return new Date(year, month - 1, day);
    }


    const monthYearMatch = trimmed.match(/^(\d{2})\/(\d{4})$/);
    if (monthYearMatch) {
      const month = parseInt(monthYearMatch[1], 10);
      const year = parseInt(monthYearMatch[2], 10);

      if (Number.isNaN(month) || Number.isNaN(year)) return null;

      return new Date(year, month - 1, 1);
    }

    return null;
  }

  private toApiDate(date: Date | undefined | null): string {
    if (!date) return '';

    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();

    if (this.dateFormat === 'mm/yy') {
      return `${m}/${y}`;
    }

    const d = String(date.getDate()).padStart(2, '0');
    return `${d}/${m}/${y}`;
  }
}
