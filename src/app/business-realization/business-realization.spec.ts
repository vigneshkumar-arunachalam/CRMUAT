import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessRealization } from './business-realization';

describe('BusinessRealization', () => {
  let component: BusinessRealization;
  let fixture: ComponentFixture<BusinessRealization>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BusinessRealization]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BusinessRealization);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
