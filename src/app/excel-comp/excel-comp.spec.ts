import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExcelComp } from './excel-comp';

describe('ExcelComp', () => {
  let component: ExcelComp;
  let fixture: ComponentFixture<ExcelComp>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExcelComp]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExcelComp);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
