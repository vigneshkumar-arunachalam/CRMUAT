import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerVisInOutLog } from './customer-vis-in-out-log';

describe('CustomerVisInOutLog', () => {
  let component: CustomerVisInOutLog;
  let fixture: ComponentFixture<CustomerVisInOutLog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerVisInOutLog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerVisInOutLog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
