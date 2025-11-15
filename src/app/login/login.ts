
import { Component, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Server } from '../app/services/server';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule],
  standalone: true,
  templateUrl: './login.html',
  styleUrl: './login.css'
})

export class Login {
  loading1 = false;
  hide = signal(true);
  loading = signal(false);
  toastMessage: string = '';

  // ✅ Strongly typed form
  form: FormGroup<{
    // email: FormControl<string>;
    UserID: FormControl<string>;
    // UserPassword:FormControl<string>;
    password: FormControl<string>;
    // remember: FormControl<boolean>;
  }>;
  passwordForm: FormGroup;
  loginList: any;
  menuSummary: any;
  loginidValue: any;

  constructor(private fb: FormBuilder, private server: Server, private router: Router) {

    this.form = this.fb.group({
      UserID: this.fb.nonNullable.control('', [Validators.required]),
      password: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(6)]),

    });
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });

  }

  toggle() { this.hide.update(v => !v); }

  submit() {
    alert("submitted")
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);

    // Simulate API call
    setTimeout(() => {
      this.loading.set(false);
      window.alert('Google sign-in (demo)');

    }, 800);
  }
  test() {
    alert("tooo bright")
  }
  loginFunction() {
    const userId = this.form.value.UserID;
    const password = this.form.value.password;
    console.log("userId", userId);
    console.log("password", password);

    // check specifically for empty values
    if (!this.form.value.UserID) {

      this.toastMessage = '❌ Error: UserID is required!';
      this.showToast('errorToast');
    } else if (!this.form.value.password) {
      this.toastMessage = '❌ Error: Password is required!';
      this.showToast('errorToast');

    }
    this.loading1 = true;
    localStorage.setItem("loginid", String(this.form.value.UserID));
    localStorage.setItem("loginpassword", String(this.form.value.password));
    this.loginidValue = localStorage.getItem("loginid");

    this.server.get('Home/GetUserLoginDetails', {
      UserID: userId,
      UserPassword: password
    }).subscribe({
      next: (res) => {
        // console.log('✅ Login success', res);
        this.loginList = res.ResponseList;
        localStorage.setItem("ResourceUID", String(res.ResponseList.ResourceUID));
        localStorage.setItem("ResourceName", String(res.ResponseList.ResourceName));
        localStorage.setItem("ResourceCode", String(res.ResponseList.ResourceCode));

        // this.toastMessage = '✅ Login Success !!';
        // this.showToast('successToast');
        //  console.log("this.loginList", this.loginList)
        this.loading1 = false;
        // if guest logs goes directly homepage, to avoid use below else use router.navigate directly
        this.server.getMenuConfigurationByResourceUID(res.ResponseList.ResourceUID).subscribe({
          next: (res) => {

            this.menuSummary = res.ResponseList;
            if (this.menuSummary.length > 0) {
              this.router.navigate(['/deals']);
            } else {
              alert('❌ Error: No Menus Mapped!');
              // console.log("errorToast");
              // this.toastMessage = '❌ Error: No Menus Mapped!!';
              // this.showToast('errorToast');

            }
          }
        });


      },
      error: (err) => {
        this.loading1 = false;
        if (err.status === 400) {
          alert('Invalid UserID or Password. Please try again.');
        }

        console.error('❌ Login error:', err);
        this.form.reset();
      }



    });


  }
  showToast(toastId: string) {
    const toastEl = document.getElementById(toastId);
    if (toastEl) {
      const toast = new bootstrap.Toast(toastEl);
      toast.show();
    }
  }
  passwordMatchValidator(form: FormGroup) {
    return form.get('newPassword')?.value === form.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }
  onSubmit(): void {
    if (this.passwordForm.valid) {
      const { currentPassword, newPassword } = this.passwordForm.value;
      // Assuming AuthService handles password update
      // this.authService.changePassword(currentPassword, newPassword).subscribe({
      //   next: () => alert('Password changed successfully!'),
      //   error: (err) => alert('Error changing password: ' + err.message)
      // });
    }
  }


}


