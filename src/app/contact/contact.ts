import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { Server } from '../app/services/server';
import { NgSelectModule } from '@ng-select/ng-select';
import * as bootstrap from 'bootstrap';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import { SharedService } from '../app/services/permission.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css'
})
export class Contact implements OnInit {
  // Pagination variables
  currentPage: number = 1;
  recordsPerPage: number = 20;

  totalRecords: number = 0;
  totalPages: number = 1;
  //
  loading = false;
  submitted = false;
  toastMessage: string = '';
  customerForm: FormGroup;
  customerUpdateForm: FormGroup;
  listContactForm: FormGroup;
  private modalRef?: Modal;
  showModal = false;
  listResult: any;
  sourceResult: any;
  getAccountLookupList: any;
  DesignationLookupList: any;
  resourceID: any;
  contactValueList: any = 0;
  contactNameValue: any = 'null';
  ContactLookupList: any;
  getCountryLookList: any;
  getStateLookList: any;
  getCityLookList: any;
  ContactTypeList: any[];
  listResultLength: any;
  currentInput: string = '';
  Search_Values: any = 'null';
  //excel download
  totalrowExcel: any = 10000;
  listResultExcel: any;
  loginresourceID: string | null;
  ContactOwnerLookupList: any;
  menuSummary: any;
  menuSummaryAdd: any;
  menuSummaryDelete: any;
  menuSummaryEdit: any;
  menuSummaryEnable: any;
  menuSummaryVisible: any;
  menuSummaryDownload: any;
  insertCustChange: any;
  customerDataList: any;
  formBuilder: any;

  constructor(private fb: FormBuilder, private api: Server, private cdr: ChangeDetectorRef, private sharedService: SharedService) {
    this.modalRef?.hide();
    this.loginresourceID = localStorage.getItem("ResourceUID");
    this.ContactTypeList = [{ ContactType: 'Mobile' }, { ContactType: 'Telephone' }];
    const today = new Date().toISOString().split('T')[0];
    this.listContactForm = this.fb.group({
      contUID: ['0', Validators.required],
    });
    this.customerForm = this.fb.group({
      ContactPersonName: ['', Validators.required],
      //  CustomerUID: ['', Validators.required],
      DesignationUID: ['', Validators.required],

      // Arrays that match backend JSON
      AddressJson: this.fb.array([this.createAddress()]),
      ContactJson: this.fb.array([this.createContactField()]),
      EMailJson: this.fb.array([this.createEmailField()]),
      AccountDetail: this.fb.array([this.createAccountField()]),

      // Scalars


      SourceUID: ['', Validators.required],
      ContactOwnerUID: ['', Validators.required],
      Medium: [''],
      Facebook: [''],
      Twitter: [''],

      LinkedIn: [''],
      IsActive: [true],
      // Dates and IDs
      CreatedDateTime: [today],  // safer ISO format
      CreatedByUID: [0],
      ModifiedDateTime: [today],
      ModifiedByUID: [0]

    });
    this.resourceID = localStorage.getItem("ResourceUID");
    this.loadContact();

    this.customerUpdateForm = this.fb.group({
      ContactUID: [''],
      // CustomerUID: ['', Validators.required],
      ContactPersonName: ['', Validators.required],
      DesignationUID: ['', Validators.required],

      // Arrays that match backend JSON
      AddressJson: this.fb.array([]),
      ContactJson: this.fb.array([]),
      EMailJson: this.fb.array([]),
      AccountDetail: this.fb.array([this.createAccountField()]),

      // Scalars

      SourceUID: ['', Validators.required],
      ContactOwnerUID: ['', Validators.required],
      Medium: [''],
      Facebook: [''],
      Twitter: [''],

      LinkedIn: [''],
      IsActive: [true],
      // Dates and IDs
      CreatedDateTime: [''],   // safer ISO format
      CreatedByUID: [0],
      ModifiedDateTime: [today],
      ModifiedByUID: [0]

    });
    this.api.getSourceLookup().subscribe({
      next: (res) => {
        // console.log('Contact from API:', res);
        this.sourceResult = res.ResponseList;
      }
    });
    this.api.getAccountLookup().subscribe({
      next: (res) => {
        // console.log('getAccountLookup from API:', res);
        this.getAccountLookupList = res.ResponseList;
      }
    });
    this.api.getDesignationLookup().subscribe({
      next: (res) => {
        // console.log('getDesignationLookup from API:', res);
        this.DesignationLookupList = res.ResponseList;
      }
    });
    this.api.getContactLookup(0, this.loginresourceID).subscribe({
      next: (res) => {
        //  console.log('ContactLookupList from API:', res);
        this.ContactLookupList = res.ResponseList;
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
      }
    });
    this.api.getUserByUserTypeLookup(3).subscribe({
      next: (res) => {

        this.ContactOwnerLookupList = res.ResponseList;
        // console.log('this.ContactOwnerLookupList from API:', this.ContactOwnerLookupList);
      }
    });




  }
  ngOnInit() {
    // Additional initialization if needed
    this.sharedService.menuSummary$.subscribe(data => {

      if (data && data.length > 2) {   // ✅ check that data exists and has at least 3 items
        this.menuSummary = data[1].SubMenuList;
        // console.log('this.menuSummary', this.menuSummary);
        this.menuSummaryAdd = this.menuSummary[1].IsAdd;
        this.menuSummaryDelete = this.menuSummary[1].IsDelete;
        this.menuSummaryEdit = this.menuSummary[1].IsEdit;
        this.menuSummaryEnable = this.menuSummary[1].IsEnable;
        this.menuSummaryVisible = this.menuSummary[1].IsVisible;
        this.menuSummaryDownload = this.menuSummary[1].IsDownload;

      } else {
        // console.warn('menuSummary data not available or insufficient length', data);
      }

    });
  }

  // === Addresses ===
  createAddress(address?: any): FormGroup {
    return this.fb.group({
      AddressLine1: [address?.AddressLine1 || '', Validators.required],
      AddressLine2: [address?.AddressLine2 || '', Validators.required],
      City: [address?.City || '', Validators.required],
      State: [address?.State || '', Validators.required],
      PinCode: [address?.PinCode || '', Validators.required],
      Country: [address?.Country || '', Validators.required],
      CountryUID: [address?.CountryUID || 0],
      StateUID: [address?.StateUID || 0],
    });
  }
  getAddressArray(form: FormGroup): FormArray {
    return form.get('AddressJson') as FormArray;
  }


  addAddressxxx(form: FormGroup, address?: any) {

    this.getAddressArray(form).push(this.createAddress(address));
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
      EMailID: [email?.EMailID || '', [Validators.required, Validators.email]]
    });
  }
  getEmailArray(form: FormGroup): FormArray {
    return form.get('EMailJson') as FormArray;
  }


  addEmailxxx(form: FormGroup, email?: any) {

    this.getEmailArray(form).push(this.createEmailField(email));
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
  // contact manipulation
  createContactField(contact?: any): FormGroup {
    return this.fb.group({
      ContactType: [contact?.ContactType || 'Mobile', Validators.required],
      ContactValue: [contact?.ContactValue || '', Validators.required]
    });
  }

  getContactArray(form: FormGroup): FormArray {
    return form.get('ContactJson') as FormArray;
  }
  addContactxx(form: FormGroup, contact?: any) {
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
  // Account-customer manipulation

  createAccountField(account?: any): FormGroup {
    return this.fb.group({

      CustomerUID: [account?.CustomerUID || '', Validators.required],

    });
  }

  getAccountArray(form: FormGroup): FormArray {
    return form.get('AccountDetail') as FormArray;
  }
  addAccountxxx(form: FormGroup, account?: any) {
    this.getAccountArray(form).push(this.createAccountField(account));
  }
  addAccount(form: FormGroup, account?: any) {
    const accountArray = this.getAccountArray(form);

    // Check if all fields in the last contact are filled
    const lastAccount = accountArray.at(accountArray.length - 1).value;
    const isLastAccountValid = Object.values(lastAccount).every(
      (value) => value !== null && value !== undefined && value !== ''
    );

    if (!isLastAccountValid) {
      // Optionally, show an error message to the user
      console.log('Please fill all fields in the current contact before adding a new one.');
      this.toastMessage = '❌ Error: Please Fill Account Values.!';
      this.showToast('errorToast'); // ❌ Error toast
      return;
    }

    // If validation passes, add a new contact
    this.getAccountArray(form).push(this.createAccountField(account));
  }
  removeAccount(form: FormGroup, index: number) {
    const arr = this.getAccountArray(form);
    if (arr.length > 1) {
      arr.removeAt(index);
    }
  }
  trackByIndex(index: number): number {
    return index;
  }



  openProgrammatically() {
    const el = document.getElementById('contactModal');
    if (el) {
      this.modalRef = new Modal(el);
      this.modalRef.show();
      // console.log("1")
    }
  }
  closeProgrammatically() {
    this.modalRef?.hide();
  }
  ListContactChanges(value: any) {
    if (value) {

      this.contactValueList = value.ContactUID;
      console.log("this.contactValueList", this.contactValueList);

    }


  }
  onClearSelection() {
    this.contactValueList = 0;
    this.applyList();

  }
  applyList() {
    this.loading = true;

    this.api.getContact(this.contactValueList, this.resourceID, this.currentPage,
      this.recordsPerPage, this.contactNameValue).subscribe({
        next: (res) => {
          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResult = res.ResponseList;
            this.listResultLength = res.ResponseList.length;
            this.totalRecords = res.ResponseList[0].TotalNoofRecords || this.listResult.length;;
            this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
            if (this.currentPage > this.totalPages) {
              this.currentPage = this.totalPages; // Reset if page exceeds total
            }
            this.loading = false;

          } else {
            this.listResult = [];
            this.listResultLength = 0;
            this.totalRecords = 0;
            this.totalPages = 0;
            this.currentPage = 1; // Reset to first page if no results
            this.loading = false;
          }
        }
      });


    this.cdr.detectChanges();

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
  onKeyUp(event: KeyboardEvent) {
    const inputElement = event.target as HTMLInputElement;
    this.currentInput = inputElement.value; // Capture the typed value
    console.log(" this.currentInput", this.currentInput)
    this.contactNameValue = inputElement.value;
  }

  onContactChangesInput() {
    const formValue = this.listContactForm.get('contUID')?.value;
    const inputValue = formValue !== null && formValue !== undefined ? formValue : this.currentInput;

    if (inputValue) {
      console.log("Submitted input value:", inputValue);
      /// this.ListCustomerChanges(inputValue); // Pass the value (form or typed)
      this.applyList()
    } else {
      console.log("No input value available");
    }
  }
  loadContact() {
    this.loading = true;
    this.api.getContact(this.contactValueList, this.resourceID, this.currentPage,
      this.recordsPerPage, this.contactNameValue).subscribe({
        next: (res) => {
          //  console.log('Contact from API:', res);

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



          this.loading = false;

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
          //  console.error('Error loading customer', err);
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
  insertAddContact() {
    this.submitted = true;
    this.loading = true;


    this.api.insertContact(this.customerForm.value).subscribe({
      next: (res) => {

        this.toastMessage = '✅ Success: Contact Inserted successfully!';
        this.showToast('successToast'); // ✅ Success toast

        window.location.reload();
        const today = new Date().toISOString().split('T')[0];
        this.customerForm.reset({
          ContactUID: [''],

          ContactPersonName: ['', Validators.required],
          DesignationUID: ['', Validators.required],

          // Arrays that match backend JSON
          AddressJson: this.fb.array([this.createAddress()]),
          ContactJson: this.fb.array([this.createContactField()]),
          EMailJson: this.fb.array([this.createEmailField()]),
          AccountDetail: this.fb.array([this.createAccountField()]),

          // Scalars

          SourceUID: ['', Validators.required],
          ContactOwnerUID: ['', Validators.required],
          Medium: [''],
          Facebook: [''],
          Twitter: [''],

          LinkedIn: [''],
          IsActive: [true],
          // Dates and IDs
          CreatedDateTime: [''],
          CreatedByUID: [0],
          ModifiedDateTime: [today],
          ModifiedByUID: [0]
        });

        this.modalRef?.hide();
        this.submitted = false;
        this.loading = false;
        this.loadContact();
      },
      error: (err) => {

        this.toastMessage = '❌ Error: Could not save Contact!';
        this.showToast('errorToast'); // ❌ Error toast
        this.submitted = false;
        this.loading = false;
      }
    });

  }
  editContact(ContactUID: number) {
    this.loading = true;

    this.api.getContactEdit(ContactUID).subscribe({
      next: (res) => {
        const customer = res.ResponseList[0];

        this.loading = false;

        const createdDate = res.ResponseList[0].CreatedDateTime ? res.ResponseList[0].CreatedDateTime.split('T')[0] : '';
        const modifiedDate = res.ResponseList[0].ModifiedDateTime ? res.ResponseList[0].ModifiedDateTime.split('T')[0] : '';
        // populate form fields if API returns data
        this.customerUpdateForm.patchValue({


          ContactPersonName: res.ResponseList[0].ContactPersonName || '',
          DesignationUID: res.ResponseList[0].DesignationUID || '',
          ContactOwnerUID: res.ResponseList[0].ContactOwnerUID || '',
          ContactUID: res.ResponseList[0].ContactUID || '',

          AccountDetail: res.ResponseList[0].AccountDetail || '',

          // Scalars

          SourceUID: res.ResponseList[0].SourceUID || '',
          Medium: res.ResponseList[0].Medium || '',
          Facebook: res.ResponseList[0].Facebook || '',
          Twitter: res.ResponseList[0].Twitter || '',
          LinkedIn: res.ResponseList[0].LinkedIn || '',
          IsActive: res.ResponseList[0].IsActive ?? '',

          // Dates and IDs
          CreatedDateTime: createdDate,
          CreatedByUID: res.ResponseList[0].CustomerUID || '0',
          ModifiedDateTime: modifiedDate,
          ModifiedByUID: res.ResponseList[0].ModifiedByUID || '0',


        });
        // ✅ handle ContactJson (FormArray)
        const contactArray = this.customerUpdateForm.get('ContactJson') as FormArray;
        contactArray.clear(); // clear old values
        (customer.ContactJson || []).forEach((c: any) => {
          contactArray.push(this.createContactField(c));
        });
        // ✅ handle ContactJson (FormArray)
        const addressArray = this.customerUpdateForm.get('AddressJson') as FormArray;
        addressArray.clear(); // clear old values
        (customer.AddressJson || []).forEach((c: any) => {
          addressArray.push(this.createAddress(c));
        });

        // ✅ handle EMailJson (FormArray)
        const emailArray = this.customerUpdateForm.get('EMailJson') as FormArray;
        emailArray.clear(); // clear old values
        (customer.EMailJson || []).forEach((c: any) => {
          emailArray.push(this.createEmailField(c));
        });
        // console.log("patch-edit value", this.customerUpdateForm.value)
        const el = document.getElementById('contactEditModal');
        if (el) {
          this.modalRef = new Modal(el);
          this.modalRef.show();
          //  console.log("1")
        }


      },
      error: (err) => {
        // console.error('Error loading customer', err);
        this.toastMessage = '❌ Error: loading Contact!';
        this.showToast('errorToast'); // ❌ Error toast
      }
    });
  }
  compareFn(c1: any, c2: any): boolean {
    return c1 && c2 ? c1.CustomerUID === c2.CustomerUID : c1 === c2;
  }
  updateContact() {
    this.loading = true;
    this.submitted = true;

    this.api.UpdateContact(this.customerUpdateForm.value).subscribe({
      next: (res) => {
        // this.customerUpdateForm.reset(); // clear form after success (optional)
        window.location.reload();
        this.toastMessage = '✅ Success: Contact Updated!';
        this.showToast('successToast'); // ✅ Success toast
        const today = new Date().toISOString().split('T')[0];
        this.customerUpdateForm.reset({
          ContactUID: [''],
          // CustomerUID: ['', Validators.required],
          ContactPersonName: ['', Validators.required],
          DesignationUID: ['', Validators.required],

          // Arrays that match backend JSON
          AddressJson: this.fb.array([this.createAddress()]),
          ContactJson: this.fb.array([this.createContactField()]),
          EMailJson: this.fb.array([this.createEmailField()]),
          AccountDetail: this.fb.array([this.createAccountField()]),

          // Scalars

          SourceUID: ['', Validators.required],
          ContactOwnerUID: ['', Validators.required],
          Medium: [''],
          Facebook: [''],
          Twitter: [''],

          LinkedIn: [''],
          IsActive: [true],
          // Dates and IDs
          CreatedDateTime: [''],   // safer ISO format
          CreatedByUID: [0],
          ModifiedDateTime: [today],
          ModifiedByUID: [0]
        });
        this.modalRef?.hide();
        this.loadContact();
        this.loading = false;
        this.submitted = false;
      },
      error: (err) => {
        //  console.error('Error inserting customer:', err);
        this.toastMessage = '❌ Error: Updating Contact!';
        this.showToast('errorToast'); // ❌ Error toast

      }
    });

  }
  exportToExcel() {
    this.api.getContact(this.contactValueList, this.resourceID, 1,
      this.totalrowExcel, this.contactNameValue).subscribe({
        next: (res) => {
          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResultExcel = res.ResponseList;
            this.loading = false;
            const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.listResultExcel);
            const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
            const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            this.saveAsExcelFile(excelBuffer, 'contact_list');

          } else {

            this.loading = false;
          }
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
  onInsertCustomerChangenotwork(value: any) {
    this.insertCustChange = value.CustomerUID;

    this.api.getCustomerEdit(this.insertCustChange).subscribe({
      next: (res) => {
        this.loading = false;
        console.log('API response:', res);
        // Get the AddressJson FormArray
        const addressArray = this.customerForm.get('AddressJson') as FormArray;

        // Check if the FormArray has at least one FormGroup
        if (addressArray.length > 0) {
          // Patch the values to the first FormGroup in the AddressJson FormArray
          addressArray.at(0).patchValue({
            AddressLine1: value.AddressLine1 || '',
            AddressLine2: value.AddressLine2 || '',
            City: value.City || '',
            State: value.State || '',
            Country: value.Country || '',
            PinCode: value.PinCode || '',
             CountryUID: value.CountryUID || 0,
              StateUID: value.StateUID || 0,
          });
        } else {
          // If no address exists, add a new FormGroup to the FormArray
          addressArray.push(
            this.formBuilder.group({
              AddressLine1: [value.AddressLine1 || ''],
              AddressLine2: [value.AddressLine2 || ''],
              City: [value.City || ''],
              State: [value.State || ''],
              Country: [value.Country || ''],
              PinCode: [value.PinCode || ''],
              CountryUID: [value.CountryUID || 0],
              StateUID: [value.StateUID || 0],
            })
          );
        }

        const contactArray = this.customerForm.get('ContactJson') as FormArray;
        if (contactArray.length > 0) {
          // Patch the values to the first FormGroup in the AddressJson FormArray
          contactArray.at(0).patchValue({
            ContactType: value.ContactType || '',
            ContactValue: value.ContactValue || '',
          });
        } else {
          // If no address exists, add a new FormGroup to the FormArray

        }
        const emailArray = this.customerForm.get('EMailJson') as FormArray;
        if (emailArray.length > 0) {
          // Patch the values to the first FormGroup in the AddressJson FormArray
          emailArray.at(0).patchValue({
            EMailID: [value.EMailID || ''],
          });
        } else {
          // If no address exists, add a new FormGroup to the FormArray
          emailArray.push(
            this.formBuilder.group({
              EMailID: [value.EMailID || ''],

            })
          );
        }


        this.cdr.detectChanges();



      },
      error: (err) => {
        // console.error('Error loading customer', err);
        this.toastMessage = '❌ Error: loading Contact!';
        this.showToast('errorToast'); // ❌ Error toast
      }
    });


  }
  onInsertCustomerChangeNandha(value: any) {
    console.log("valuesss-all", value);
    console.log("valuesss on change", value.CustomerUID);

    this.insertCustChange = value.CustomerUID;

    // Get the AddressJson FormArray
    const addressArray = this.customerForm.get('AddressJson') as FormArray;

    // Check if the FormArray has at least one FormGroup
    if (addressArray.length > 0) {
      // Patch the values to the first FormGroup in the AddressJson FormArray
      addressArray.at(0).patchValue({
        AddressLine1: value.AddressLine1 || '',
        AddressLine2: value.AddressLine2 || '',
        City: value.City || '',
        State: value.State || '',
        Country: value.Country || '',
        PinCode: value.PinCode || '',
        CountryUID: value.CountryUID || 0,
        StateUID: value.StateUID || 0,
      });
    } else {
      // If no address exists, add a new FormGroup to the FormArray
      addressArray.push(
        this.formBuilder.group({
          AddressLine1: [value.AddressLine1 || ''],
          AddressLine2: [value.AddressLine2 || ''],
          City: [value.City || ''],
          State: [value.State || ''],
          Country: [value.Country || ''],
          PinCode: [value.PinCode || ''],
          CountryUID: [value.CountryUID || 0],
          StateUID: [value.StateUID || 0],
        })
      );
    }

    console.log("this.customerForm", this.customerForm.value);
  }
  onInsertCustomerChange(value: any) {
    // console.log("value",value);
    this.insertCustChange = value.CustomerUID;

    this.api.getCustomerEdit(this.insertCustChange).subscribe({
      next: (res) => {
        this.loading = false;
        console.log('API response:', res);

        // Get the AddressJson FormArray
        const addressArray = this.customerForm.get('AddressJson') as FormArray;

        // Check if the FormArray has at least one FormGroup
        if (addressArray.length > 0) {
          // Patch the values to the first FormGroup in the AddressJson FormArray
          addressArray.at(0).patchValue({
            AddressLine1: res.ResponseList[0].AddressJson[0].AddressLine1 || '',
            AddressLine2: res.ResponseList[0].AddressJson[0].AddressLine2 || '',
            City: res.ResponseList[0].AddressJson[0].City || '',
            State: res.ResponseList[0].AddressJson[0].State || '',
            Country: res.ResponseList[0].AddressJson[0].Country || '',
            PinCode: res.ResponseList[0].AddressJson[0].PinCode || '',
            CountryUID: res.ResponseList[0].AddressJson[0].CountryUID || 0,
            StateUID: res.ResponseList[0].AddressJson[0].StateUID || 0,
          });
        } else {
          // If no address exists, add a new FormGroup to the FormArray
          addressArray.push(
            this.formBuilder.group({
              AddressLine1: [res.ResponseList[0].AddressJson[0].AddressLine1 || '', Validators.required],
              AddressLine2: [res.ResponseList[0].AddressJson[0].AddressLine2 || ''],
              City: [res.ResponseList[0].AddressJson[0].City || '', Validators.required],
              State: [res.ResponseList[0].AddressJson[0].State || '', Validators.required],
              Country: [res.ResponseList[0].AddressJson[0].Country || '', Validators.required],
              PinCode: [res.ResponseList[0].AddressJson[0].PinCode || '', Validators.required],
              CountryUID: [res.ResponseList[0].AddressJson[0].CountryUID || 0],
              StateUID: [res.ResponseList[0].AddressJson[0].StateUID || 0],
            })
          );
        }

        // Get the ContactJson FormArray
        const contactArray = this.customerForm.get('ContactJson') as FormArray;
        // console.log('contactArray:', contactArray, 'length:', contactArray?.length);
        // console.log('value from API:', JSON.stringify(value, null, 2));
        //   console.log("res.ResponseList[0]",res.ResponseList[0]);
        // console.log("res.ResponseList[0].ContactJson.ContactType",res.ResponseList[0].ContactJson[0].ContactType);
        //    console.log("res.ResponseList[0].ContactJson.ContactValue",res.ResponseList[0].ContactJson[0].ContactValue);
        if (contactArray?.length > 0) {
          // console.log('Patching first contact:', contactArray.at(0).value);
          contactArray.at(0).patchValue({
            ContactType: res.ResponseList[0].ContactJson[0].ContactType || '',
            ContactValue: res.ResponseList[0].ContactJson[0].ContactValue || ''
          });
          console.log('After patching first contact:', contactArray.at(0).value);
        } else {
          //  console.log('Adding new contact with value:', value);
          contactArray.push(this.createContactField(value));
          console.log('After adding contact:', contactArray.at(0)?.value);
        }

        // Get the EMailJson FormArray
        const emailArray = this.customerForm.get('EMailJson') as FormArray;
        if (emailArray.length > 0) {
          // Patch the values to the first FormGroup in the EMailJson FormArray
          emailArray.at(0).patchValue({
            EMailID: res.ResponseList[0].EMailJson[0].EMailID || '',
          });
        } else {
          // If no email exists, add a new FormGroup to the FormArray
          emailArray.push(
            this.formBuilder.group({
              EMailID: [value.EMailID || '', [Validators.required, Validators.email]],
            })
          );
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading customer data:', err);
        this.toastMessage = '❌ Error: Failed to load customer data!';
        this.showToast('errorToast'); // ❌ Error toast
      },
    });
  }

}



