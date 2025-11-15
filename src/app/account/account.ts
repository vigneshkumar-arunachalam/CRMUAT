import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { Server } from '../app/services/server';
import { NgSelectModule } from '@ng-select/ng-select';
declare var iziToast: any;
import * as bootstrap from 'bootstrap';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import { SharedService } from '../app/services/permission.service';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './account.html',
  styleUrl: './account.css'
})
export class Account implements OnInit {
  // Pagination variables
  currentPage: number = 1;
  recordsPerPage: number = 20;

  totalRecords: number = 0;
  totalPages: number = 1;
  listResult: any;
  listResultLength: any;
  //excel download
  totalrowExcel: any = 10000;
  listResultExcel: any;
  //
  loading = false;
  submitted = false;
  isEditing = false;
  editableContent = "⋯"
  customerForm: FormGroup;
  editcustomerForm: FormGroup;
  listAccountForm: FormGroup;

  BusinessTypeList: any;
  custNameValue: any = 'null';
  DealTenureList: { DealTenure: string; }[];
  industryTypeResult: any;
  toastMessage: string = '';
  resourceID: any;
  getAccountLookupList: any;
  cusValueList: any = 0;
  getCountryLookList: any;
  getStateLookList: any;
  getCityLookList: any;
  ContactTypeList: any[];

  currentInput: string = '';
  Search_Values: any = 'null';
  menuSummary: any;
  menuSummaryAdd: any;
  menuSummaryDelete: any;
  menuSummaryEdit: any;
  menuSummaryEnable: any;
  menuSummaryVisible: any;
  menuSummaryDownload: any;

  constructor(private fb: FormBuilder, private api: Server, private cdr: ChangeDetectorRef, private sharedService: SharedService) {
    this.BusinessTypeList = [{ BusinessType: 'New Business' }];
    this.DealTenureList = [{ DealTenure: 'Per Month' }, { DealTenure: 'Per Year' }];
    this.ContactTypeList = [{ ContactType: 'Mobile' }, { ContactType: 'Telephone' }];
    this.listAccountForm = this.fb.group({
      custUID: ['0'],
    });


    this.customerForm = this.fb.group({
      CustomerName: ['', Validators.required],

      // Arrays that match backend JSON
      AddressJson: this.fb.array([this.createAddress()]),
      ContactJson: this.fb.array([this.createContactField()]),
      EMailJson: this.fb.array([this.createEmailField()]),

      // Scalars
      Website: ['', Validators.required],
      BusinessType: [''],
      NatureofBusiness: [''],
      ExpectedRevenue: [0, Validators.required],
      ExpectedRevenueTenure: ['', Validators.required],
      IndustryType: ['', Validators.required],
      IsActive: [true],

      // Dates and IDs
      CreatedDateTime: [new Date().toISOString()],   // safer ISO format
      CreatedByUID: [0],
      ModifiedDateTime: ['0001-01-01T00:00:00'],
      ModifiedByUID: [0]
    });
    this.resourceID = localStorage.getItem("ResourceUID");

    this.loadCustomer();
    this.editcustomerForm = this.fb.group({
      CustomerName: ['', Validators.required],
      CustomerUID: [''],
      ContactJson: this.fb.array([]),
      AddressJson: this.fb.array([]),
      EMailJson: this.fb.array([]),

      // Scalars
      Website: ['', Validators.required],
      BusinessType: [''],
      NatureofBusiness: [''],
      ExpectedRevenue: [0, Validators.required],
      ExpectedRevenueTenure: ['', Validators.required],
      IndustryType: ['', Validators.required],
      IsActive: [false],

      // Dates and IDs
      CreatedDateTime: [new Date().toISOString()],   // safer ISO format
      CreatedByUID: [0],
      ModifiedDateTime: ['0001-01-01T00:00:00'],
      ModifiedByUID: [0]
    });





    this.api.getIndustryTypeLookup().subscribe({
      next: (res) => {
        //  console.log('Customer from API:', res);
        this.loading = false;
        this.industryTypeResult = res.ResponseList;
      }
    });
    this.api.getAccountLookup().subscribe({
      next: (res) => {
        // console.log('getAccountLookup from API:', res);
        this.getAccountLookupList = res.ResponseList;
      }
    });
    this.api.getCountryLookup().subscribe({
      next: (res) => {
        // console.log('getAccountLookup from API:', res);
        this.getCountryLookList = res.ResponseList;
      }
    });
    this.api.getStateLookup().subscribe({
      next: (res) => {
        // console.log('getAccountLookup from API:', res);
        this.getStateLookList = res.ResponseList;
      }
    });
    this.api.getCityLookup().subscribe({
      next: (res) => {
        // console.log('getAccountLookup from API:', res);
        this.getCityLookList = res.ResponseList;
           //    console.log('getAccountLookup from API:', res);
      }
    });
  }
  ngOnInit() {
    // Additional initialization if needed
    this.sharedService.menuSummary$.subscribe(data => {

      if (data && data.length > 2) {   // ✅ check that data exists and has at least 3 items
        this.menuSummary = data[1].SubMenuList;
        //  console.log('this.menuSummary', this.menuSummary);
        this.menuSummaryAdd = this.menuSummary[0].IsAdd;
        this.menuSummaryDelete = this.menuSummary[0].IsDelete;
        this.menuSummaryEdit = this.menuSummary[0].IsEdit;
        this.menuSummaryEnable = this.menuSummary[0].IsEnable;
        this.menuSummaryVisible = this.menuSummary[0].IsVisible;
        this.menuSummaryDownload = this.menuSummary[0].IsDownload;

      } else {
        // console.warn('menuSummary data not available or insufficient length', data);
      }

    });
  }
  applyList() {
    const startingRecord = (this.currentPage - 1) * this.recordsPerPage; // Calculate starting record
    this.api.getCustomer(this.cusValueList, this.resourceID, this.currentPage, this.recordsPerPage, this.custNameValue).subscribe({
      next: (res) => {
        if (res.ResponseList && res.ResponseList.length > 0) {
          this.listResult = res.ResponseList;
          this.listResultLength = res.ResponseList.length;
          this.totalRecords = res.ResponseList[0].TotalNoofRecords || this.listResult.length; // Ensure TotalNoofRecords is reliable
          this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
          if (this.currentPage > this.totalPages) {
            this.currentPage = this.totalPages; // Reset if page exceeds total
          }
        } else {
          this.listResult = [];
          this.listResultLength = 0;
          this.totalRecords = 0;
          this.totalPages = 0;
          this.currentPage = 1; // Reset to first page if no results
        }
        this.cdr.detectChanges(); // Trigger UI update after data is processed
      },
      error: (err) => {
        console.error('Error fetching data:', err);
        this.listResult = [];
        this.listResultLength = 0;
        this.totalRecords = 0;
        this.totalPages = 0;
        this.currentPage = 1;
        this.cdr.detectChanges(); // Trigger UI update on error
      }
    });

    this.custNameValue = 'null';
  }
  applyList1() {

    this.api.getCustomer(this.cusValueList, this.resourceID, this.currentPage,
      this.recordsPerPage, this.custNameValue).subscribe({
        next: (res) => {

          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResult = res.ResponseList;
            this.listResultLength = res.ResponseList.length;
            this.totalRecords = res.ResponseList[0].TotalNoofRecords || this.listResult.length;;
            this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
            if (this.currentPage > this.totalPages) {
              this.currentPage = this.totalPages; // Reset if page exceeds total
            }
          } else {
            this.listResult = [];
            this.listResultLength = 0;
            this.totalRecords = 0;
            this.totalPages = 0;
            this.currentPage = 1; // Reset to first page if no results
          }
        }
      });
    this.cdr.detectChanges();
    this.custNameValue = '';

  }
  onPreviousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.applyList();
    }
  }

  onNextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.applyList();
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.applyList();
    }
  }
  // New methods for First and Last page navigation
  onFirstPage() {
    if (this.currentPage !== 1) {
      this.currentPage = 1;
      this.applyList();
    }
  }

  onLastPage() {
    if (this.currentPage !== this.totalPages) {
      this.currentPage = this.totalPages;
      this.applyList();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }


  ListCustomerChanges(value: any) {
    if (value) {
      this.cusValueList = value.CustomerUID;
    }
  }
  onClearSelection() {
    this.cusValueList = 0;
    this.applyList();

  }
  onKeyUp(event: KeyboardEvent) {
    const inputElement = event.target as HTMLInputElement;
    this.currentInput = inputElement.value; // Capture the typed value
    console.log(" this.currentInput", this.currentInput)
    this.custNameValue = inputElement.value;
  }

  onCustomerChangesInput() {
    const formValue = this.listAccountForm.get('custUID')?.value;
    const inputValue = formValue !== null && formValue !== undefined ? formValue : this.currentInput;

    if (inputValue) {
      console.log("Submitted input value:", inputValue);
      /// this.ListCustomerChanges(inputValue); // Pass the value (form or typed)
      this.applyList()
    } else {
      console.log("No input value available");
    }
  }


  loadCustomer() {
    this.loading = true;
    const startingRecord = (this.currentPage - 1) * this.recordsPerPage; // Calculate starting record
    this.api.getCustomer(this.cusValueList, this.resourceID, this.currentPage,
      this.recordsPerPage, this.custNameValue).subscribe({
        next: (res) => {
          //  console.log('Customer from API:', res);
          this.loading = false;

          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResult = res.ResponseList;
            this.listResultLength = res.ResponseList.length;
            this.totalRecords = res.ResponseList[0].TotalNoofRecords || this.listResult.length;;
            this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
            if (this.currentPage > this.totalPages) {
              this.currentPage = this.totalPages; // Reset if page exceeds total
            }
          } else {
            this.listResult = [];
            this.listResultLength = 0;
            this.totalRecords = 0;
            this.totalPages = 0;
            this.currentPage = 1; // Reset to first page if no results
          }

          // populate form fields if API returns data
          this.customerForm.patchValue({
            name: res.name || '',
            mobile: res.mobile || '',
            work: res.work || '',
            salesOwner: res.salesOwner || '',
            subscriptionStatus: res.subscriptionStatus || 'Active',
            smsSubscriptionStatus: res.smsSubscriptionStatus || 'Subscribed',
            lifecycleStage: res.lifecycleStage || 'Lead',
            status: res.status || 'Open'
          });

          // if accounts or emails come as arrays, rebuild form arrays

        },
        error: (err) => {
          // console.error('Error loading customer', err);
        }
      });
  }

  private modalRef?: Modal;
  showModal = false;
  // Create controls


  // contact manipulation
  createContactField(contact?: any): FormGroup {
    return this.fb.group({
      ContactType: [contact?.ContactType || 'Mobile'],
      ContactValue: [contact?.ContactValue]
    });
  }

  getContactArray(form: FormGroup): FormArray {
    return form.get('ContactJson') as FormArray;
  }
  addContactxxold(form: FormGroup, contact?: any) {
    this.getContactArray(form).push(this.createContactField(contact));
  }
  addContact(form: FormGroup, contact?: any) {
    const contactArray = this.getContactArray(form);

    // Check if all fields in the last contact are filled
    const lastContact = contactArray.at(contactArray.length - 1).value;
    const isLastContactValid = Object.values(lastContact).every(
      (value) => value !== null && value !== undefined && value !== ''
    );

    if (!isLastContactValid) {
      // Optionally, show an error message to the user
      console.log('Please fill all fields in the current contact before adding a new one.');
      this.toastMessage = '❌ Error: Please Fill Contact Values.!';
      this.showToast('errorToast'); // ❌ Error toast
      return;
    }

    // If validation passes, add a new contact
    contactArray.push(this.createContactField(contact));
  }
  removeContact(form: FormGroup, index: number) {
    const arr = this.getContactArray(form);
    if (arr.length > 1) {
      arr.removeAt(index);
    }
  }

  // === Addresses ===
  createAddress(address?: any): FormGroup {
    return this.fb.group({
      AddressLine1: [address?.AddressLine1 || '', Validators.required],
      AddressLine2: [address?.AddressLine2 || '', Validators.required],
      City: [address?.City || '', Validators.required],
      State: [address?.State || '', Validators.required],
      PinCode: [address?.PinCode || '', Validators.required],
      Country: [address?.Country || '', Validators.required]
    });
  }
  getAddressArray(form: FormGroup): FormArray {
    return form.get('AddressJson') as FormArray;
  }


  addAddress(form: FormGroup, address?: any) {
    const addressArray = this.getAddressArray(form);

    // Check if all fields in the last address are filled
    const lastAddress = addressArray.at(addressArray.length - 1).value;
    const isLastAddressValid = Object.values(lastAddress).every(
      (value) => value !== null && value !== undefined && value !== ''
    );

    if (!isLastAddressValid) {
      // Optionally, show an error message to the user
      console.log('Please fill all fields in the current address before adding a new one.');
      this.toastMessage = '❌ Error: Please Fill Address Values.!';
      this.showToast('errorToast'); // ❌ Error toast
      return;
    }

    this.getAddressArray(form).push(this.createAddress(address));
  }
  removeAddress(form: FormGroup, index: number) {

    const arr = this.getAddressArray(form);
    if (arr.length > 1) {
      arr.removeAt(index);
    }
  }

  // === Email ===
  createEmailField(email?: any): FormGroup {
    return this.fb.group({
      EMailID: [email?.EMailID || '']
    });
  }
  getEmailArray(form: FormGroup): FormArray {
    return form.get('EMailJson') as FormArray;
  }


  addEmail(form: FormGroup, email?: any) {
    const emailArray = this.getEmailArray(form);
    // Check if all fields in the last address are filled
    const lastEmail = emailArray.at(emailArray.length - 1).value;
    const isLastEmailValid = Object.values(lastEmail).every(
      (value) => value !== null && value !== undefined && value !== ''
    );

    if (!isLastEmailValid) {
      // Optionally, show an error message to the user
      console.log('Please fill all fields in the current Email before adding a new one.');
      this.toastMessage = '❌ Error: Please Fill Email Values.!';
      this.showToast('errorToast'); // ❌ Error toast
      return;
    }

    this.getEmailArray(form).push(this.createEmailField(email));
  }
  removeEmail(form: FormGroup, index: number) {

    const arr = this.getEmailArray(form);
    if (arr.length > 1) {
      arr.removeAt(index);
    }
  }



  submitForm() {
    this.submitted = true;
    this.loading = true;

    if (this.customerForm.get('CustomerName')?.hasError('required')) {

      alert('Customer Name Missing!');
      this.submitted = false;
      this.loading = false;

      return; // stop here
    }

    if (this.customerForm.get('AddressJson')?.invalid) {
      alert('Address Missing!');
      this.submitted = false;
      this.loading = false;
      return;
    }

    if (this.customerForm.get('IndustryType')?.invalid) {

      alert('Industry Type Missing!');
      this.submitted = false;
      this.loading = false;

      return; // stop here
    }


    this.api.insertCustomer(this.customerForm.value).subscribe({
      next: (res) => {

        this.toastMessage = '✅ Success: Account Inserted successfully!';
        this.showToast('successToast'); // ✅ Success toast
        window.location.reload();
        // this.customerForm.reset(); // clear form after success (optional)
        this.customerForm.reset({
          CustomerName: ['', Validators.required],

          // Arrays that match backend JSON
          AddressJson: this.fb.array([this.createAddress()]),
          ContactJson: this.fb.array([this.createContactField()]),
          EMailJson: this.fb.array([this.createEmailField()]),

          // Scalars
          Website: [''],
          BusinessType: [''],
          NatureofBusiness: [''],
          ExpectedRevenue: [0],
          ExpectedRevenueTenure: [''],
          IndustryType: ['', Validators.required],
          IsActive: [true],

          // Dates and IDs
          CreatedDateTime: [new Date().toISOString()],   // safer ISO format
          CreatedByUID: [0],
          ModifiedDateTime: ['0001-01-01T00:00:00'],
          ModifiedByUID: [0]
        });
        this.modalRef?.hide();
        this.loadCustomer();
        this.submitted = false; // reset flag
        this.loading = false;
      },
      error: (err) => {

        this.toastMessage = '❌ Error: Could not save Accounts!';
        this.showToast('errorToast'); // ❌ Error toast

      }
    });

  }
  updateAccount() {
    this.submitted = true;
    this.loading = true;

    this.api.UpdateCustomer(this.editcustomerForm.value).subscribe({
      next: (res) => {

        this.toastMessage = '✅ Success: Account Updated successfully!';
        this.showToast('successToast'); // ✅ Success toast
        window.location.reload();
        // this.editcustomerForm.reset(); // clear form after success (optional)
        this.editcustomerForm.reset({
          CustomerName: ['', Validators.required],
          CustomerUID: [''],
          // Arrays that match backend JSON
          AddressJson: this.fb.array([]),
          ContactJson: this.fb.array([]),
          EMailJson: this.fb.array([this.createEmailField()]),

          // Scalars
          Website: [''],
          BusinessType: [''],
          NatureofBusiness: [''],
          ExpectedRevenue: [0],
          ExpectedRevenueTenure: [''],
          IndustryType: ['', Validators.required],
          IsActive: [false],

          // Dates and IDs
          CreatedDateTime: [new Date().toISOString()],   // safer ISO format
          CreatedByUID: [0],
          ModifiedDateTime: ['0001-01-01T00:00:00'],
          ModifiedByUID: [0]
        });

        this.modalRef?.hide();
        this.submitted = false; // reset flag
        this.loading = false;
        this.loadCustomer();
      },
      error: (err) => {

        this.toastMessage = '❌ Error: Could not add Accounts!';
        this.showToast('errorToast'); // ❌ Error toast
      }
    });

  }

  openProgrammatically() {
    const el = document.getElementById('myModal');
    if (el) {
      this.modalRef = new Modal(el);
      this.modalRef.show();
      // console.log("1")
    }
  }

  trackByIndex(index: number): number {
    return index;
  }
  edit(CustomerUID: any) {
    this.editAccount(CustomerUID);
    // alert(CustomerUID)
  }
  editAccount(customerUID: number) {
    this.api.getCustomerEdit(customerUID).subscribe({
      next: (res) => {
        const customer = res.ResponseList[0];
        // populate form fields if API returns data
        this.editcustomerForm.patchValue({


          CustomerName: res.ResponseList[0].CustomerName || '',
          CustomerUID: res.ResponseList[0].CustomerUID,

          // Scalars
          Website: res.ResponseList[0].Website || '',
          BusinessType: res.ResponseList[0].BusinessType || '',
          NatureofBusiness: res.ResponseList[0].NatureofBusiness || '',
          ExpectedRevenue: res.ResponseList[0].ExpectedRevenue || 0,
          ExpectedRevenueTenure: res.ResponseList[0].ExpectedRevenueTenure || '',
          IndustryType: res.ResponseList[0].IndustryType || '',
          IsActive: res.ResponseList[0].IsActive || '',

          // Dates and IDs
          CreatedDateTime: res.ResponseList[0].CreatedDateTime || '',
          CreatedByUID: res.ResponseList[0].CustomerUID || 0,
          ModifiedDateTime: res.ResponseList[0].ModifiedDateTime || '',
          ModifiedByUID: res.ResponseList[0].ModifiedByUID || 0,
        });

        // ✅ handle ContactJson (FormArray)
        const contactArray = this.editcustomerForm.get('ContactJson') as FormArray;
        contactArray.clear(); // clear old values
        (customer.ContactJson || []).forEach((c: any) => {
          contactArray.push(this.createContactField(c));
        });
        // ✅ handle ContactJson (FormArray)
        const addressArray = this.editcustomerForm.get('AddressJson') as FormArray;
        addressArray.clear(); // clear old values
        (customer.AddressJson || []).forEach((c: any) => {
          addressArray.push(this.createAddress(c));
        });

        // ✅ handle EMailJson (FormArray)
        const emailArray = this.editcustomerForm.get('EMailJson') as FormArray;
        emailArray.clear(); // clear old values
        (customer.EMailJson || []).forEach((c: any) => {
          emailArray.push(this.createEmailField(c));
        });

        const el = document.getElementById('editmyModal');
        if (el) {
          this.modalRef = new Modal(el);
          this.modalRef.show();
          // console.log("1")
        }


      },
      error: (err) => {
        // console.error('Error loading customer', err);
        this.toastMessage = '❌ Error: loading Account!';
        this.showToast('errorToast'); // ❌ Error toast
      }
    });
  }



  closeProgrammatically() {
    this.modalRef?.hide();
  }


  showToast(toastId: string) {
    const toastEl = document.getElementById(toastId);
    if (toastEl) {
      const toast = new bootstrap.Toast(toastEl);
      toast.show();
    }
  }
  exportToExcel() {
    this.api.getCustomer(this.cusValueList, this.resourceID, 1, this.totalrowExcel, this.custNameValue).subscribe({
      next: (res) => {
        if (res.ResponseList && res.ResponseList.length > 0) {
          this.listResultExcel = res.ResponseList;
          const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.listResultExcel);
          const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
          const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
          this.saveAsExcelFile(excelBuffer, 'account_list');

        } else {
        }
        this.cdr.detectChanges(); // Trigger UI update after data is processed
      },
      error: (err) => {
        this.cdr.detectChanges(); // Trigger UI update on error
      }
    });
  }


  saveAsExcelFile(buffer: any, fileName: string) {
    const data: Blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + '.xlsx');
  }
  Search(data: any) {
    if (data.target.value) {
      this.Search_Values = data.target.value;
    } else {
      this.Search_Values = 'null';

    }
    console.log("this.values", this.Search_Values);
    this.applyList();
  }

  onSearchClear(event: any) {
    console.log('Search input cleared-before');
    this.Search_Values = 'null'; // Clear the search value when "x" is clicked
    this.applyList(); // Call applyList to refresh the list
    console.log('Search input cleared', this.Search_Values);
  }




}




