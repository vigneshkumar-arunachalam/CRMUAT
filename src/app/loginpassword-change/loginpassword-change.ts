
import { Component, signal, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Server } from '../app/services/server';
import * as bootstrap from 'bootstrap';


@Component({
  selector: 'app-loginpassword-change',
  imports: [ReactiveFormsModule,  CommonModule],
  templateUrl: './loginpassword-change.html',
  styleUrl: './loginpassword-change.css'
})
export class LoginpasswordChange {
  loading1 = false;
  hide = signal(true);
  loading = signal(false);
  toastMessage: string = '';


  passwordForm: FormGroup;
  loginList: any;
  menuSummary: any;
  loginidValue: any;
  responseList: any;

  constructor(private fb: FormBuilder, private server: Server, private router: Router, private cdr: ChangeDetectorRef) {

    this.passwordForm = this.fb.group({
      UserID: [''],
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  toggle() { this.hide.update(v => !v); }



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
  loginPwdChange(): void {


    const userId = this.passwordForm.value.UserID;
    const currentPassword = this.passwordForm.value.currentPassword;
    const newPassword = this.passwordForm.value.newPassword;
    const confirmPassword = this.passwordForm.value.confirmPassword;
    this.server.updateUserPassword(userId, currentPassword, newPassword, confirmPassword).subscribe({
      next: (res) => {
        this.responseList = res.ResponseCode;

        console.log("this.responseList", this.responseList);
        if (res.ResponseCode == 2000) {
          this.cdr.detectChanges();
          this.toastMessage = '✅ Password Update Success !!';
          this.showToast('successToast');
          alert("✅ Password Update Success !!");
          this.cdr.detectChanges();
          this.router.navigate(['/deals']);
        } else {
          this.cdr.detectChanges();
          this.toastMessage = '❌ Error: Invalid User!!';
          this.showToast('errorToast');
          alert("❌ Error: Invalid User!!")

        }

      }
    });



  }


}


