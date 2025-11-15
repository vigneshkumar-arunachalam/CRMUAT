import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TravelReport } from './travel-report';

describe('TravelReport', () => {
  let component: TravelReport;
  let fixture: ComponentFixture<TravelReport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TravelReport]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TravelReport);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
