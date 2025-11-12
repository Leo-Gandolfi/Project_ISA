import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiagramaView } from './diagrama-view';

describe('DiagramaView', () => {
  let component: DiagramaView;
  let fixture: ComponentFixture<DiagramaView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiagramaView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DiagramaView);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
