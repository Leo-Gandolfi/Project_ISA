import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumoView } from './resumo-view';

describe('ResumoView', () => {
  let component: ResumoView;
  let fixture: ComponentFixture<ResumoView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumoView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResumoView);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
