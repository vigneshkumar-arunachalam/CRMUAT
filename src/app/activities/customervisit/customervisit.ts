import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators, FormsModule } from '@angular/forms';
import { Server } from '../../app/services/server';
import { HttpClient } from '@angular/common/http';
declare var iziToast: any;
import * as bootstrap from 'bootstrap';
import { NgxPrintModule } from 'ngx-print';

@Component({
  selector: 'app-customervisit',
  imports: [RouterModule, CommonModule, ReactiveFormsModule, FormsModule,NgxPrintModule],
  templateUrl: './customervisit.html',
  styleUrl: './customervisit.css'
})
export class Customervisit {


  loading = false;
  getAccountLookupList: any;
  customerVisitInOutForm: FormGroup;

  private modalRef?: Modal;
  locationData: any;
  ResourceUIDValue: string | null;
  ResourceNameValue: string | null;
  ResourceCodeValue: string | null;
  getDivisionLookupList: any;
  listDetails: any;
  listResult: any;
  listResultLength: any;
  CustomerResult: any[] = [];
  toastMessage: string = '';
  chechVariable: any;
  traverLogList: any;
  visitTypeList: any;
  CVRCompletedStatus: boolean = false;
  CustomerResultLength: any = 0;
  recentDate: any;
  CustomerVisitLogUID: any;
  constructor(private fb: FormBuilder, private api: Server, private http: HttpClient, private cdr: ChangeDetectorRef) {
    this.modalRef?.hide();
    const today = new Date().toISOString().split('T')[0];
    this.ResourceUIDValue = localStorage.getItem("ResourceUID");
    this.ResourceNameValue = localStorage.getItem("ResourceName");
    this.ResourceCodeValue = localStorage.getItem("ResourceCode");
    this.visitTypeList = [{ visitType: 'Proactive' }, { visitType: 'Reactive' }];
    this.getLookupList();

    this.customerVisitInOutForm = this.fb.group({
      CustomerVisitUID: [0],
      VisitDate: [today],
      DivisionUID: [0],
      VisitedByUID: [this.ResourceUIDValue],//
      visitType: [0],
      PurposeofVisit: [''],
      Responsibility: [''],//
      OtherVerticalBusiness: [''],//
      NextVisitDate: [today],
      FocusArea: [''],
      Remarks: [''],
      CustomerVisitLogUID: [0],/////
      CreatedDateTime: [today],   // safer ISO format
      CreatedByUID: [this.ResourceUIDValue],
      ModifiedDateTime: [today],
      ModifiedByUID: [this.ResourceUIDValue],

      ContactJson: this.fb.array([this.createAddress()]),
      CustomerVisitDiscussionJson: this.fb.array([this.createPointDiscuss()]),
      CustomerVisitActionJson: this.fb.array([this.createAction()]),

    });

    this.api.getVisitedCustomerList(this.ResourceUIDValue, today).subscribe({
      next: (res) => {
        if (res.ResponseList && res.ResponseList.length > 0) {
          this.CustomerResult = res.ResponseList;
          this.CustomerResultLength = res.ResponseList.length;

        }
      }
    });

    this.recentDate = this.customerVisitInOutForm.value.VisitDate;
    this.CustomerVisitLogUID = this.customerVisitInOutForm.value.CustomerVisitLogUID;

  }
  get ContactJson(): FormArray {
    return this.customerVisitInOutForm.get('ContactJson') as FormArray;
  }
  createAddress(address?: any): FormGroup {
    const today = new Date().toISOString().split('T')[0];
    return this.fb.group({
      PersonMet: [address?.PersonMet || '', Validators.required],
      ContactPersonName: [address?.ContactPersonName || '', Validators.required],
      Designation: [address?.Designation || '', Validators.required],
      CustomerVisitContactUID: [address?.CustomerVisitContactUID || 0],
      CreatedByUID: [this.ResourceUIDValue],
      CreatedDateTime: [today],
      ModifiedDateTime: [today],
      ModifiedByUID: [this.ResourceUIDValue],

    });
  }
  get addresses(): FormArray {
    return this.customerVisitInOutForm.get('addresses') as FormArray;
  }

  addAddress() {
    const addressArray = this.customerVisitInOutForm.get('ContactJson') as FormArray;
    // Check if all fields in the last address are filled
    const lastAddress = addressArray.at(addressArray.length - 1).value;
    const isLastEmailValid = Object.values(lastAddress).every(
      (value) => value !== null && value !== undefined && value !== ''
    );

    if (!isLastEmailValid) {
      // Optionally, show an error message to the user

      this.toastMessage = '❌ Error: Please Fill Contact Details.!';
      this.showToast('errorToast'); // ❌ Error toast
      return;
    }

    this.ContactJson.push(this.createAddress());
  }
  removeAddress(i: number) {
    this.ContactJson.removeAt(i);
  }

  get CustomerVisitDiscussionJson(): FormArray {
    return this.customerVisitInOutForm.get('CustomerVisitDiscussionJson') as FormArray;
  }
  createPointDiscuss(CustomerVisitDiscussionJson?: any): FormGroup {
    const today = new Date().toISOString().split('T')[0];
    return this.fb.group({

      PointDiscussed: [CustomerVisitDiscussionJson?.PointDiscussed || '', Validators.required],
      CustomerVisitDiscussionUID: [CustomerVisitDiscussionJson?.CustomerVisitDiscussionUID || 0],
      CreatedDateTime: [today],
      CreatedByUID: [this.ResourceUIDValue],
      ModifiedDateTime: [today],
      ModifiedByUID: [this.ResourceUIDValue]

    });
  }
  get pointsDiscussed(): FormArray {
    return this.customerVisitInOutForm.get('pointsDiscussed') as FormArray;
  }

  addPointDiscussed() {
    const pointsDiscussedArray = this.customerVisitInOutForm.get('CustomerVisitDiscussionJson') as FormArray;
    // Check if all fields in the last address are filled
    const lastPointDiscussed = pointsDiscussedArray.at(pointsDiscussedArray.length - 1).value;
    const isLastPointDiscussedValid = Object.values(lastPointDiscussed).every(
      (value) => value !== null && value !== undefined && value !== ''
    );

    if (!isLastPointDiscussedValid) {
      // Optionally, show an error message to the user

      this.toastMessage = '❌ Error: Please Fill Points Discussed.!';
      this.showToast('errorToast'); // ❌ Error toast
      return;
    }

    this.CustomerVisitDiscussionJson.push(this.createPointDiscuss());
  }
  removePointDiscussed(i: number) {
    this.CustomerVisitDiscussionJson.removeAt(i);
  }

  get CustomerVisitActionJson(): FormArray {
    return this.customerVisitInOutForm.get('CustomerVisitActionJson') as FormArray;
  }
  createAction(CustomerVisitActionJson?: any): FormGroup {
    const today = new Date().toISOString().split('T')[0];
    // convert backend datetime to valid yyyy-MM-dd
    const formatDate = (dateString: string): string => {
      if (!dateString) return today;
      const date = new Date(dateString);
      // If invalid (like "0001-01-01T00:00:00"), return today
      if (isNaN(date.getTime()) || date.getFullYear() === 1) return today;
      return date.toISOString().split('T')[0];
    };

    return this.fb.group({

      ActionPoint: [CustomerVisitActionJson?.ActionPoint || '', Validators.required],
      // TargetDate: [CustomerVisitActionJson?.TargetDate || today, Validators.required],
      TargetDate: [formatDate(CustomerVisitActionJson?.TargetDate), Validators.required],
      Responsibility: [CustomerVisitActionJson?.Responsibility || '', Validators.required],
      CustomerVisitActionUID: [CustomerVisitActionJson?.CustomerVisitActionUID || 0],
      CreatedDateTime: [today],
      CreatedByUID: [this.ResourceUIDValue],
      ModifiedDateTime: [today],
      ModifiedByUID: [this.ResourceUIDValue],
    });
  }
  get action(): FormArray {
    return this.customerVisitInOutForm.get('action') as FormArray;
  }

  addAction() {
    const actionArray = this.customerVisitInOutForm.get('CustomerVisitActionJson') as FormArray;
    // Check if all fields in the last address are filled
    const lastAction = actionArray.at(actionArray.length - 1).value;
    const isLastActionValid = Object.values(lastAction).every(
      (value) => value !== null && value !== undefined && value !== ''
    );

    if (!isLastActionValid) {

      this.toastMessage = '❌ Error: Please Fill Action Plan & Target Date.!';
      this.showToast('errorToast');
      return;
    }

    this.CustomerVisitActionJson.push(this.createAction());
  }
  removeAction(i: number, CustomerVisitActionJson: any) {
    console.log("CustomerVisitActionJson", CustomerVisitActionJson);
    this.CustomerVisitActionJson.removeAt(i);
  }

  get CirculationToJson(): FormArray {
    return this.customerVisitInOutForm.get('CirculationToJson') as FormArray;
  }
  createCirculationTo(CirculationToJson?: any): FormGroup {
    return this.fb.group({
      SNo: [CirculationToJson?.SNo || '', Validators.required],
      CirculationTo: [CirculationToJson?.CirculationTo || '', Validators.required],


    });
  }
  get CirculationTo(): FormArray {
    return this.customerVisitInOutForm.get('CirculationTo') as FormArray;
  }
  addCirculationTo() {
    this.CirculationToJson.push(this.createCirculationTo());
  }
  removeCirculationTo(i: number) {
    this.CirculationToJson.removeAt(i);
  }



  getLookupList() {

    this.api.getAccountLookup().subscribe({
      next: (res) => {
      //  console.log('getAccountLookup from API:', res);
        this.getAccountLookupList = res.ResponseList;
      }
    });
    this.api.getDivisionLookup().subscribe({
      next: (res) => {
        // console.log('getDivisionLookupList from API:', res);
        this.getDivisionLookupList = res.ResponseList;
      }
    });

  }
  getVisitCustomerList() {
    this.CustomerResult = [];
    this.CustomerResultLength = 0;
    this.recentDate = this.customerVisitInOutForm.value.VisitDate;
    this.api.getVisitedCustomerList(this.ResourceUIDValue, this.customerVisitInOutForm.value.VisitDate).subscribe({
      next: (res) => {
        if (res.ResponseList && res.ResponseList.length > 0) {
          this.CustomerResult = res.ResponseList;
          this.listResultLength = res.ResponseList.length;
          this.CustomerResultLength = res.ResponseList.length;

          this.loading = false;
        } else {
          this.loading = false;
          this.CustomerResultLength = 0;
        }
      }
    });
    this.cdr.detectChanges();
  }
  showToast(toastId: string) {
    const toastEl = document.getElementById(toastId);
    if (toastEl) {
      const toast = new bootstrap.Toast(toastEl);
      toast.show();
    }
  }


  insertCustomerVisit() {

    this.loading = true;
    if (this.CustomerVisitLogUID == 0) {
      this.toastMessage = '❌ Error: Please Select Customer!';
      this.showToast('errorToast');
      this.loading = false;
      return;

    } else {
      this.loading = false;
      this.api.insertCustomerVisit(this.customerVisitInOutForm.value).subscribe({
        next: (res) => {

          this.toastMessage = '✅ Success: Inserted successfully!';
          this.showToast('successToast'); // ✅ Success toast
          // window.location.reload();
          // this.customerForm.reset(); // clear form after success (optional)
          const today = new Date().toISOString().split('T')[0];
          this.customerVisitInOutForm.reset({
            CustomerVisitUID: [0],
            VisitDate: [today],
            DivisionUID: [0],
            VisitedByUID: [this.ResourceUIDValue],//
            visitType: [0],
            PurposeofVisit: [''],
            Responsibility: [''],//
            OtherVerticalBusiness: [''],//
            NextVisitDate: [today],
            FocusArea: [''],
            Remarks: [''],
            CustomerVisitLogUID: [0],/////
            CreatedDateTime: [today],   // safer ISO format
            CreatedByUID: [this.ResourceUIDValue],
            ModifiedDateTime: [today],
            ModifiedByUID: [this.ResourceUIDValue],

            ContactJson: this.fb.array([this.createAddress()]),
            CustomerVisitDiscussionJson: this.fb.array([this.createPointDiscuss()]),
            CustomerVisitActionJson: this.fb.array([this.createAction()]),

          });
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.toastMessage = '❌ Error: Could not save !';
          this.showToast('errorToast'); // ❌ Error toast

        }
      });

    }
    this.loading = false;



  }
  updateCustomerVisit() {


    this.api.updateCustomerVisit(this.customerVisitInOutForm.value).subscribe({
      next: (res) => {


        this.toastMessage = '✅ Success: Updated successfully!';
        this.showToast('successToast'); // ✅ Success toast
        // window.location.reload();
        // this.editcustomerForm.reset(); // clear form after success (optional)
        const today = new Date().toISOString().split('T')[0];
        this.customerVisitInOutForm.reset({
          CustomerVisitUID: [0],
          VisitDate: [today],
          DivisionUID: [0],
          VisitedByUID: [this.ResourceUIDValue],//
          visitType: [0],
          PurposeofVisit: [''],
          Responsibility: [''],//
          OtherVerticalBusiness: [''],//
          NextVisitDate: [today],
          FocusArea: [''],
          Remarks: [''],
          CustomerVisitLogUID: [0],/////
          CreatedDateTime: [today],   // safer ISO format
          CreatedByUID: [this.ResourceUIDValue],
          ModifiedDateTime: [today],
          ModifiedByUID: [this.ResourceUIDValue],
          // ContactJson: this.fb.array([this.createAddress()]),
          // CustomerVisitDiscussionJson: this.fb.array([this.createPointDiscuss()]),
          // CustomerVisitActionJson: this.fb.array([this.createAction()]),

        });
        ['ContactJson', 'CustomerVisitDiscussionJson', 'CustomerVisitActionJson'].forEach((key) => {
          const array = this.customerVisitInOutForm.get(key) as FormArray;
          array.clear();
          if (key === 'ContactJson') array.push(this.createAddress());
          if (key === 'CustomerVisitDiscussionJson') array.push(this.createPointDiscuss());
          if (key === 'CustomerVisitActionJson') array.push(this.createAction());
        });

        this.modalRef?.hide();

      },
      error: (err) => {

        this.toastMessage = '❌ Error: Could not add Accounts!';
        this.showToast('errorToast'); // ❌ Error toast
      }
    });

  }


  customerChange() {

    const selectedUID = this.customerVisitInOutForm.get('CustomerVisitLogUID')?.value;
    const selectedCustomer = this.CustomerResult.find((customer: { CustomerVisitLogUID: number; }) => customer.CustomerVisitLogUID === +selectedUID);
    console.log('Selected Customer:', selectedCustomer);
    console.log('Selected Customer:CVR_Completed', selectedCustomer.CVR_Completed);
    console.log('Selected Customer:CustomerVisitLogUID', selectedCustomer.CustomerVisitLogUID);
    this.CVRCompletedStatus = selectedCustomer.CVR_Completed;
    this.CustomerVisitLogUID = selectedCustomer.CustomerVisitLogUID;

    if (this.CVRCompletedStatus == true) {
      this.getCustomerVisitTravelLogUID(selectedCustomer.CustomerVisitLogUID);
    } else {
      console.log("this.recentDate", this.recentDate)
      const today = new Date().toISOString().split('T')[0];
      this.customerVisitInOutForm.reset({
        CustomerVisitUID: [0],
        VisitDate: [this.recentDate],
        DivisionUID: [0],
        VisitedByUID: [this.ResourceUIDValue],//
        visitType: [0],
        PurposeofVisit: [''],
        Responsibility: [''],//
        OtherVerticalBusiness: [''],//
        NextVisitDate: [today],
        FocusArea: [''],
        Remarks: [''],
        CustomerVisitLogUID: [selectedCustomer.CustomerVisitLogUID],/////
        CreatedDateTime: [today],   // safer ISO format
        CreatedByUID: [this.ResourceUIDValue],
        ModifiedDateTime: [today],
        ModifiedByUID: [this.ResourceUIDValue],
        // ContactJson: this.fb.array([this.createAddress()]),
        // CustomerVisitDiscussionJson: this.fb.array([this.createPointDiscuss()]),
        // CustomerVisitActionJson: this.fb.array([this.createAction()]),

      });
      ['ContactJson', 'CustomerVisitDiscussionJson', 'CustomerVisitActionJson'].forEach((key) => {
        const array = this.customerVisitInOutForm.get(key) as FormArray;
        array.clear();
        if (key === 'ContactJson') array.push(this.createAddress());
        if (key === 'CustomerVisitDiscussionJson') array.push(this.createPointDiscuss());
        if (key === 'CustomerVisitActionJson') array.push(this.createAction());
      });

    }
    // You can now use selectedCustomer, which contains all properties like CustomerVisitLogUID, CustomerName, etc.
  }

  getCustomerVisitTravelLogUID(CustomerVisitLogUID: any) {
    console.log("edit")
    this.api.getCustomerVisitByTravelLogUID(CustomerVisitLogUID).subscribe({
      next: (res) => {
        if (res.ResponseList && res.ResponseList.length > 0) {
          this.traverLogList = res.ResponseList;
          this.loading = false;
          const today = new Date().toISOString().split('T')[0];
          const visitDate = res.ResponseList[0].VisitDate ? res.ResponseList[0].VisitDate.split('T')[0] : '';
          const nextVisitDate = res.ResponseList[0].NextVisitDate ? res.ResponseList[0].NextVisitDate.split('T')[0] : '';
          const createdDateTime = res.ResponseList[0].CreatedDateTime ? res.ResponseList[0].CreatedDateTime.split('T')[0] : '';
          const modifiedDateTime = res.ResponseList[0].ModifiedDateTime ? res.ResponseList[0].ModifiedDateTime.split('T')[0] : '';
          this.customerVisitInOutForm.patchValue({


            //
            VisitDate: visitDate || today,
            DivisionUID: res.ResponseList[0].DivisionUID || 0,
            VisitedByUID: res.ResponseList[0].VisitedByUID || this.ResourceUIDValue,
            visitType: res.ResponseList[0].VisitType || 0,
            PurposeofVisit: res.ResponseList[0].PurposeofVisit || '',
            Responsibility: res.ResponseList[0].Responsibility || '',
            OtherVerticalBusiness: res.ResponseList[0].OtherVerticalBusiness || '',
            NextVisitDate: nextVisitDate || today,
            FocusArea: res.ResponseList[0].FocusArea || '',
            Remarks: res.ResponseList[0].Remarks || '',
            CustomerVisitLogUID: res.ResponseList[0].CustomerVisitLogUID || 0,
            CreatedDateTime: createdDateTime || today,
            CreatedByUID: res.ResponseList[0].CreatedByUID || this.ResourceUIDValue,
            ModifiedDateTime: modifiedDateTime || today,

            CustomerVisitUID: res.ResponseList[0].CustomerVisitUID || [0],
            ModifiedByUID: res.ResponseList[0].ModifiedByUID || this.ResourceUIDValue,

          });
          const customer = res.ResponseList[0];
          // ✅ handle ContactJson (FormArray)
          const contactArray = this.customerVisitInOutForm.get('ContactJson') as FormArray;
          contactArray.clear(); // clear old values
          (customer.ContactJson || []).forEach((c: any) => {
            contactArray.push(this.createAddress(c));
          });

          // ✅ handle CustomerVisitActionJson (FormArray)
          const actionArray = this.customerVisitInOutForm.get('CustomerVisitActionJson') as FormArray;
          actionArray.clear(); // clear old values  
          (customer.CustomerVisitActionJson || []).forEach((c: any) => {
            actionArray.push(this.createAction(c));
          });

          // ✅ handle CustomerVisitDiscussionJson (FormArray)
          const discussionArray = this.customerVisitInOutForm.get('CustomerVisitDiscussionJson') as FormArray;
          discussionArray.clear(); // clear old values
          (customer.CustomerVisitDiscussionJson || []).forEach((c: any) => {
            discussionArray.push(this.createPointDiscuss(c));
          });

          if (res && res.ResponseList && Array.isArray(res.ResponseList[0]?.ContactJson) && res.ResponseList[0].ContactJson.length === 0) {
            console.log("contacttttt");
            this.ContactJson.push(this.createAddress());
          }
            if (res && res.ResponseList && Array.isArray(res.ResponseList[0]?.CustomerVisitActionJson) && res.ResponseList[0].CustomerVisitActionJson.length === 0) {
            console.log("CustomerVisitActionJson");
            this.CustomerVisitActionJson.push(this.createAction());
          }
            if (res && res.ResponseList && Array.isArray(res.ResponseList[0]?.CustomerVisitDiscussionJson) && res.ResponseList[0].CustomerVisitDiscussionJson.length === 0) {
            console.log("CustomerVisitDiscussionJson");
            this.CustomerVisitDiscussionJson.push(this.createPointDiscuss());
          }

        } else {

          this.loading = false;
        }
      }
    });
  }
   printContent() {
    // Add print-mode class to body temporarily
    document.body.classList.add('print-mode');
    window.print();
    // Remove class after printing (handled by browser)
    // Note: The class is removed automatically when the print dialog closes
  }

}
