import { Component, HostListener } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { Server } from '../app/services/server';
import { NgSelectModule } from '@ng-select/ng-select';
import { Router, RouterLink } from '@angular/router';
@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './topbar.html',
  styleUrl: './topbar.css'
})
export class Topbar {
  private modalRef?: Modal;
  LoginDetailForm: FormGroup;
  loginList: any;
    showProfile = false;

  constructor(private fb: FormBuilder, private api: Server,private router: Router) {
    this.modalRef?.hide();
    const today = new Date().toISOString().split('T')[0];
    this.LoginDetailForm = this.fb.group({

      ContactNo: ['', Validators.required],
      EMailID: ['', Validators.required],
      ResourceCode: ['', Validators.required],
      ResourceName: ['', Validators.required],

      UserID: ['', Validators.required],
      UserPassword: ['', Validators.required],
      WorkingLocation: ['', Validators.required],
      IsLeadGenerator: ['', Validators.required],

    });









  }
  openProgrammatically_previous() {
    var loginID = localStorage.getItem("loginid");
    var loginPassword = localStorage.getItem("loginpassword");
    this.api.get('Home/GetUserLoginDetails', {
      UserID: loginID,
      UserPassword: loginPassword
    }).subscribe({
      next: (res) => {

        this.loginList = res.ResponseList;
        console.log("this.loginList", this.loginList);
        this.LoginDetailForm.patchValue({


          ContactNo: res.ResponseList.ContactNo || '',
          EMailID: res.ResponseList.EMailID || '',
          ResourceCode: res.ResponseList.ResourceCode || '',
          ResourceName: res.ResponseList.ResourceName || '',

          UserID: res.ResponseList.UserID || '',
          UserPassword:res.ResponseList.UserPassword || '',
          WorkingLocation: res.ResponseList.WorkingLocation || '',

          IsLeadGenerator: res.ResponseList.IsLeadGenerator || '',




        });

      },

    });

    const el = document.getElementById('LoginDetailsModal');
    if (el) {
      this.modalRef = new Modal(el);
      this.modalRef.show();
      console.log("1")
    }
  }
    openProgrammatically() {
    var loginID = localStorage.getItem("loginid");
    var loginPassword = localStorage.getItem("loginpassword");
    console.log("loginID", loginID);
    console.log("loginPassword", loginPassword);
    this.api.get('Home/GetUserLoginDetails', {
      UserID: loginID,
      UserPassword: loginPassword
    }).subscribe({
      next: (res) => {

        this.loginList = res.ResponseList;
        console.log("this.loginList", this.loginList);


      },

    });


  }
  closeProgrammatically() {
    this.modalRef?.hide();
  }
  abc() {
    alert("hiii")
  }
   @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const profileCard = document.querySelector('.profile-card');
    const userBtn = document.querySelector('.actions button:last-child'); // 👤 button

    if (
      this.showProfile &&
      profileCard &&
      !profileCard.contains(target) &&
      userBtn &&
      !userBtn.contains(target)
    ) {
      this.showProfile = false; // close card
    }
  }
   toggleProfile() {
  if (!this.showProfile) {
    this.openProgrammatically();
  }
  this.showProfile = !this.showProfile;
}


  changePassword() {
    //alert("Redirect to Change Password Page / Open Modal");
    this.router.navigate(['/loginPwdChange']); 
  }

  logout() {
    localStorage.clear();
   // alert("You have been logged out!");
     this.router.navigate(['/login']);  // if you have routing
  }

}
