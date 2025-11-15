import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginpasswordChange } from './loginpassword-change';

describe('LoginpasswordChange', () => {
  let component: LoginpasswordChange;
  let fixture: ComponentFixture<LoginpasswordChange>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginpasswordChange]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoginpasswordChange);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
