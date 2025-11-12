import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccessRestrictions } from './access-restrictions';

describe('AccessRestrictions', () => {
  let component: AccessRestrictions;
  let fixture: ComponentFixture<AccessRestrictions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccessRestrictions]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccessRestrictions);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
