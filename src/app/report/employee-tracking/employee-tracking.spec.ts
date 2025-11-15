import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeTracking } from './employee-tracking';

describe('EmployeeTracking', () => {
  let component: EmployeeTracking;
  let fixture: ComponentFixture<EmployeeTracking>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeTracking]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeTracking);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
