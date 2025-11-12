import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';

import { QuillModule } from 'ngx-quill';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { quillModules, quillFormats } from '../../../quill.config';
import { Vacancy, VacancyService } from '../../../services/vacancy';
import { ChatMessageComponent } from '../../chat-message/chat-message';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';

@Component({
  selector: 'app-vacancy-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    QuillModule,
    RouterModule,
    ChatMessageComponent,
    BreadcrumbModule
  ],
  templateUrl: './vacancy-form.html',
  styleUrl: './vacancy-form.scss'
})
export class VacancyForm implements OnInit {
  vacancyForm!: FormGroup;
  isEditMode = false;
  private vacancyId: string | null = null;
  pageTitle = 'Nova vaga';
  isChatVisible = false;

  public customQuillModules = quillModules;
  public customQuillFormats = quillFormats;

  items: MenuItem[] = [];
  contractTypes = [ { label: 'Presencial', value: 'PRESENCIAL' }, { label: 'Remoto', value: 'REMOTO' }, { label: 'Híbrido', value: 'HIBRIDO' } ];
  accessTypes = [ { label: 'Pública', value: 'PUBLICA' }, { label: 'Privada', value: 'PRIVADA' } ];

  private initialData: Vacancy | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly vacancyService: VacancyService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state as { vacancyData: Vacancy };
    if (state?.vacancyData) {
      this.initialData = state.vacancyData;
    }
  }

  ngOnInit(): void {
    this.items = [
      { label: 'Vagas', routerLink: ['/vagas'] },
      { label: this.pageTitle }
    ];

    this.vacancyForm = this.fb.group({
      title: ['', Validators.required],
      area: ['', Validators.required],
      contractType: [null, Validators.required],
      locality: ['', Validators.required],
      visibility: [null, Validators.required],
      responsibilities: [''],
      requiredRequirements: this.fb.array([]),
      desiredRequirements: this.fb.array([]),
      skills: this.fb.array([]),
      status: ['EM_ANDAMENTO', Validators.required]
    });

    this.vacancyId = this.route.snapshot.queryParamMap.get('id');

    if (this.vacancyId) {
      this.isEditMode = true;
      this.pageTitle = 'Editar vaga';

      this.items[this.items.length - 1] = { label: this.pageTitle };

      this.vacancyService.findOne(this.vacancyId).subscribe(vacancy => {
        this.patchForm(vacancy);
      });
    } else if (this.initialData) {
      this.patchForm(this.initialData);
    }
  }

  private patchForm(vacancy: any): void {
    this.vacancyForm.patchValue({
      title: vacancy.title,
      area: vacancy.area,
      contractType: vacancy.contract_type || vacancy.contractType,
      locality: vacancy.locality,
      visibility: vacancy.visibility,
      responsibilities: vacancy.responsibilities,
      status: vacancy.status
    });

    this.requiredRequirements.clear();
    this.desiredRequirements.clear();

    vacancy.requirements?.forEach((req: any) => {
      const type = req.requirement_type || req.requirementType;

      const formArray = req.requirement_type === 'OBRIGATORIO' 
        ? this.requiredRequirements 
        : this.desiredRequirements;

      formArray.push(this.fb.control(req.requirement, Validators.required));
    });
  }

  get requiredRequirements() { return this.vacancyForm.get('requiredRequirements') as FormArray; }
  get desiredRequirements() { return this.vacancyForm.get('desiredRequirements') as FormArray; }
  get skills() { return this.vacancyForm.get('skills') as FormArray; } 

  addRequirement(type: 'required' | 'desired', inputElement: HTMLInputElement) {
    const value = inputElement.value.trim();
    if (!value) return;
    const formArray = type === 'required' ? this.requiredRequirements : this.desiredRequirements;
    formArray.push(this.fb.control(value, Validators.required));
    inputElement.value = '';
  }
  removeRequirement(type: 'required' | 'desired', index: number) {
    const formArray = type === 'required' ? this.requiredRequirements : this.desiredRequirements;
    formArray.removeAt(index);
  }

  addSkill(inputElement: HTMLInputElement) {
    const value = inputElement.value.trim();
    if (!value) return;
    this.skills.push(this.fb.control(value, Validators.required));
    inputElement.value = '';
  }
  removeSkill(index: number) {
    this.skills.removeAt(index);
  }

  toggleChat(): void {
    this.isChatVisible = !this.isChatVisible;
  }

  handleSuggestion(jobData: any): void {
    console.log('Sugestão recebida do agente:', jobData);
    
    this.patchForm(jobData);
    
    this.isChatVisible = false;
  }

  onSubmit() {
      if (this.vacancyForm.invalid) {
        this.vacancyForm.markAllAsTouched();
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
      }

      const formValue = this.vacancyForm.value;

      const requirements = [
        ...formValue.requiredRequirements.map((req: string) => ({
          requirement: req,
          requirementType: 'OBRIGATORIO'
        })),
        ...formValue.desiredRequirements.map((req: string) => ({
          requirement: req,
          requirementType: 'DESEJAVEL'
        }))
      ];

      const payload = {
        title: formValue.title,
        area: formValue.area,
        contract_type: formValue.contractType,
        locality: formValue.locality,
        visibility: formValue.visibility,
        responsibilities: formValue.responsibilities,
        status: formValue.status,
        requirements: requirements
      };

      if (this.isEditMode && this.vacancyId) {
        this.vacancyService.updateJob(this.vacancyId, payload).subscribe({
          next: () => {
            alert('Vaga atualizada com sucesso!');
            this.router.navigate(['/vagas/info', this.vacancyId]);
          },
          error: (err) => {
            console.error('Erro ao atualizar vaga', err);
            alert('Ocorreu um erro ao atualizar a vaga. Verifique o console para mais detalhes.');
          }
        });
      } else {
        this.vacancyService.createJob(payload).subscribe({
          next: (response) => {
            this.router.navigate(['/vagas/info', response.id]); 
          },
          error: (err) => {
            console.error('Erro ao criar vaga', err);
            alert('Ocorreu um erro ao criar a vaga. Verifique o console para mais detalhes.');
          }
        });
      }
  }
}

