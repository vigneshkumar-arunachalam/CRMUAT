import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BootstrapCard } from './bootstrap-card';

describe('BootstrapCard', () => {
  let component: BootstrapCard;
  let fixture: ComponentFixture<BootstrapCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BootstrapCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BootstrapCard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
