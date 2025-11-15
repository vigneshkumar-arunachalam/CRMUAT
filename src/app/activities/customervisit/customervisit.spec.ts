import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Customervisit } from './customervisit';

describe('Customervisit', () => {
  let component: Customervisit;
  let fixture: ComponentFixture<Customervisit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Customervisit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Customervisit);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
