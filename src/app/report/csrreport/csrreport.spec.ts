import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Csrreport } from './csrreport';

describe('Csrreport', () => {
  let component: Csrreport;
  let fixture: ComponentFixture<Csrreport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Csrreport]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Csrreport);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
