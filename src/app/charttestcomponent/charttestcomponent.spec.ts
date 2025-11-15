import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Charttestcomponent } from './charttestcomponent';

describe('Charttestcomponent', () => {
  let component: Charttestcomponent;
  let fixture: ComponentFixture<Charttestcomponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Charttestcomponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Charttestcomponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
