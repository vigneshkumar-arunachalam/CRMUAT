import { Component, ChangeDetectorRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators, FormsModule } from '@angular/forms';
import { Server } from '../app/services/server';
import { NgSelectModule } from '@ng-select/ng-select';
import * as bootstrap from 'bootstrap';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

import { Directive, ElementRef, HostListener } from '@angular/core';
import { SharedService } from '../app/services/permission.service';


@Component({
  selector: 'app-user-master',
  imports: [RouterModule, CommonModule, ReactiveFormsModule, FormsModule, NgSelectModule],
  templateUrl: './user-master.html',
  styleUrl: './user-master.css'
})
export class UserMaster {
  // Pagination variables
  currentPage: number = 1;
  recordsPerPage: number = 15;

  totalRecords: number = 0;
  totalPages: number = 1;
  //
  listUserMasterForm: FormGroup;
  listResultLength: any;
  private isDown = false;
  private startX = 0;
  private scrollLeft = 0;
  //
  loading = false;
  //excel download
  totalrowExcel: any = 10000;
  listResultExcel: any;

  addUserMasterForm: FormGroup;
  updateUserMasterForm: FormGroup;
  // customerUpdateForm: FormGroup;
  private modalRef?: Modal;
  showModal = false;
  listResult: any;
  submitted = false;
  dealStageListDetails: any;
  dealStageListDetailsLength: any = 0;
  isEditing: any = {};
  CargoTypeLookupList: any;
  ContactLookupList: any;
  getDealStagesLookupList: any;
  getDivisionLookupList: any;
  getSubDivisionLookupList: any;
  getIndustryTypeLookupList: any;
  getAccountLookupList: any;
  getBranchLookupList: any;
  getSalesOwnerList: any;
  getLeadGeneratorList: any;
  getCrossSellingOwnerList: any;
  getReportingHeadList: any;
  DealTenureList: any;
  BusinessTypeList: any;
  RatingList: any;
  CurrencyList: any;
  dealStageBarDetails: any;
  dealStageList: boolean = false;
  // custom modal
  dealStageForm: FormGroup;
  showPrompt = false;
  promptInput = "";
  selectedStage: any = null;
  RFQWonStatus: any;
  StatusUID: any;
  showDeal: boolean = false;
  RFQFinStatusChange: any;
  allDealUID: any;
  DesignationLookupList: any;
  WorkingLocationLookupList: any;
  DivisionValue: any;
  FICList: any;
  resourceID: any;
  getResourceLookupList: any;
  loginresourceID: any;
  resourceUID_UM: any = 0;
  resourceName_UM: any = 'null';
  currentInput: string = '';
  Search_Values: any = 'null';
  menuSummary: any;
  menuSummaryAdd: any;
  menuSummaryDelete: any;
  menuSummaryEdit: any;
  menuSummaryEnable: any;
  menuSummaryVisible: any;
  menuSummaryDownload: any;

  constructor(private fb: FormBuilder, private api: Server, private el: ElementRef, private cdr: ChangeDetectorRef, private sharedService: SharedService) {

    this.modalRef?.hide();
    const today = new Date().toISOString().split('T')[0];
    this.addUserMasterForm = this.fb.group({
      ResourceCode: ['', Validators.required],
      ResourceName: ['', Validators.required],
      // Scalars
      DesignationUID: ['', Validators.required],
      WorkingLocationUID: ['', Validators.required],
      ContactNo: ['', Validators.required],
      EMailID: ['', [Validators.required, Validators.email]],
      IsSaleOwner: [false],
      IsLeadGenerator: [false],
      IsAdmin: [false],
      IsFIC: [false],
      IsReportingHead: [false],
      UserID: ['', Validators.required],//
      UserPassword: ['', Validators.required],
      IsActive: [true],

      CreatedDateTime: [today],
      CreatedByUID: [1],//
      CreatedBy: [''],//
      ModifiedDateTime: [today],
      ModifiedByUID: [0],//
      ModifiedBy: [''],
      DivisionUID: [''],
      SubDivisionUID: [''],
      BranchUID: [''],
      FICUID: [''],
      ReportingManagerUID: [''],


    });
    this.updateUserMasterForm = this.fb.group({
      ResourceCode: ['', Validators.required],
      ResourceName: ['', Validators.required],
      // Scalars
      DesignationUID: ['', Validators.required],
      WorkingLocationUID: ['', Validators.required],
      ContactNo: ['', Validators.required],
      EMailID: ['', [Validators.required, Validators.email]],
      IsSaleOwner: [false],
      IsLeadGenerator: [false],
      IsAdmin: [false],
      IsReportingHead: [false],
      IsFIC: [false],
      UserID: ['', Validators.required],//
      UserPassword: ['', Validators.required],
      IsActive: [true],

      CreatedDateTime: [today],
      CreatedByUID: [''],//
      CreatedBy: [''],//
      ModifiedDateTime: [today],
      ModifiedByUID: [''],//
      ModifiedBy: [''],
      ResourceUID: [''],
      DivisionUID: [''],
      SubDivisionUID: [''],
      BranchUID: [''],
      FICUID: [''],
      ReportingManagerUID: [''],


    });


    this.dealStageForm = this.fb.group({
      DealUID: [''],
      UpdateStatusUID: [''],
      ModifiedByUID: [''],
      ActionDate: ['', Validators.required],
      LostReason: [{ value: '', disabled: true }], // initially disabled
      RFQFinalStatus: ['', Validators.required],
      // RFQStatus: [''],

    });
    this.listUserMasterForm = this.fb.group({
      resource: [0],

    });
    this.DealTenureList = [{ DealTenure: 'Per Month' }, { DealTenure: 'Per Year' }];
    this.BusinessTypeList = [{ BusinesstType: 'New Business' }, { BusinesstType: 'Existing Business-Renewal' }, { BusinesstType: 'Existing Business-Upgrade' }];
    this.RatingList = [{ Rating: 'Hot' }, { Rating: 'Medium' }, { Rating: 'Cold' }];
    this.CurrencyList = [{ Currency: 'INR' }, { Currency: 'USD' }];
    this.RFQWonStatus = [{ RFQFinalStatus: 'RFQ Won' }, { RFQFinalStatus: 'RFQ Lost' }];
    this.loginresourceID = localStorage.getItem("ResourceUID");
    this.getLookupList();
    this.loadUserMaster();


  }
  ngOnInit() {
    // Additional initialization if needed
    this.sharedService.menuSummary$.subscribe(data => {

      if (data && data.length > 2) {   // ✅ check that data exists and has at least 3 items
        this.menuSummary = data[1].SubMenuList;
      //  console.log('this.menuSummary', this.menuSummary);
        this.menuSummaryAdd = this.menuSummary[2].IsAdd;
        this.menuSummaryDelete = this.menuSummary[2].IsDelete;
        this.menuSummaryEdit = this.menuSummary[2].IsEdit;
        this.menuSummaryEnable = this.menuSummary[2].IsEnable;
        this.menuSummaryVisible = this.menuSummary[2].IsVisible;
        this.menuSummaryDownload = this.menuSummary[2].IsDownload;
      
      } else {
        // console.warn('menuSummary data not available or insufficient length', data);
      }

    });
  }

  onDateChange(event: any) {
    const value = event.target.value;
    const parts = value.split('/');

    if (parts.length === 3) {
      const day = +parts[0];
      const month = +parts[1] - 1; // JS months are 0-based
      const year = +parts[2];

      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
        this.addUserMasterForm.get('CreatedDateTime')?.setValue(new Date(year, month, day));
      }
    }
  }
  onDivisionChange(value: any) {
    // console.log('division,value',value);
    this.addUserMasterForm.get('SubDivisionUID')?.setValue(null);
    this.addUserMasterForm.get('BranchUID')?.setValue(null);
    this.DivisionValue = value.DivisionUID;
    this.getSubDivisionLookupList = [];
    this.getBranchLookupList = [];

    this.api.getSubDivisionLookup(this.DivisionValue).subscribe({
      next: (res) => {
        // console.log('getSubDivisionLookup from API:', res);
        this.getSubDivisionLookupList = res.ResponseList;
      }
    });
    this.api.getBranchLookup(this.DivisionValue).subscribe({
      next: (res) => {
        // console.log('getBranchLookup from API:', res);
        this.getBranchLookupList = res.ResponseList;
      }
    });

  }
  onDivisionChangeEdit(value: any) {
    // console.log('division,value',value);
    this.updateUserMasterForm.get('SubDivisionUID')?.setValue(null);
    this.updateUserMasterForm.get('BranchUID')?.setValue(null);
    this.DivisionValue = value.DivisionUID;
    this.getSubDivisionLookupList = [];
    this.getBranchLookupList = [];

    this.api.getSubDivisionLookup(this.DivisionValue).subscribe({
      next: (res) => {
        // console.log('getSubDivisionLookup from API:', res);
        this.getSubDivisionLookupList = res.ResponseList;
      }
    });
    this.api.getBranchLookup(this.DivisionValue).subscribe({
      next: (res) => {
        // console.log('getBranchLookup from API:', res);
        this.getBranchLookupList = res.ResponseList;
      }
    });

  }
  onDivisionChange1(value: any) {
    this.DivisionValue = value;
    this.getSubDivisionLookupList = [];
    this.getBranchLookupList = [];

    this.api.getSubDivisionLookup(this.DivisionValue).subscribe({
      next: (res) => {
        // console.log('getSubDivisionLookup from API:', res);
        this.getSubDivisionLookupList = res.ResponseList;
      }
    });
    this.api.getBranchLookup(this.DivisionValue).subscribe({
      next: (res) => {
        // console.log('getBranchLookup from API:', res);
        this.getBranchLookupList = res.ResponseList;
      }
    });

  }
  openProgrammatically() {
    const el = document.getElementById('addUserMasterModal');


    if (el) {
      this.modalRef = new Modal(el);
      this.modalRef.show();

    }
  }
  getLookupList() {


    this.api.getDivisionLookup().subscribe({
      next: (res) => {
        this.getDivisionLookupList = res.ResponseList;
      }
    });

    this.api.getUserByUserTypeLookup(1).subscribe({
      next: (res) => {
        this.getSalesOwnerList = res.ResponseList;
      }
    });
    this.api.getUserByUserTypeLookup(2).subscribe({
      next: (res) => {

        this.getLeadGeneratorList = res.ResponseList;
      }
    });

    this.api.getDesignationLookup().subscribe({
      next: (res) => {

        this.DesignationLookupList = res.ResponseList;
      }
    });
    this.api.getWorkingLocationLookup().subscribe({
      next: (res) => {

        this.WorkingLocationLookupList = res.ResponseList;
      }
    });

    this.api.getResourceLookup().subscribe({
      next: (res) => {
        this.getResourceLookupList = res.ResponseList;
      }
    });

  }
  resourceChange(value: any) {

    this.resourceUID_UM = value.ResourceUID;
    this.resourceName_UM = value.ResourceName;

  }
  closeProgrammatically() {
    this.modalRef?.hide();
  }
  loadUserMaster() {

    this.api.getResources(this.resourceUID_UM, this.loginresourceID, this.currentPage, this.recordsPerPage, this.resourceName_UM).subscribe({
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
  }
  getDealStage(DealUID: number) {
    this.allDealUID = DealUID;
    this.getDealStageBar(DealUID);
    // this.api.getDeals(DealUID).subscribe({
    //   next: (res) => {
    //     console.log('Contact from API:', res);
    //     this.dealStageListDetails = res.ResponseList;
    //     this.dealStageListDetailsLength = res.ResponseList.length;
    //     console.log("this.dealStageListDetailsLength", this.dealStageListDetailsLength);
    //     if (this.dealStageListDetailsLength == 0) {
    //       this.dealStageList = false;
    //     } else {
    //       this.dealStageList = true;

    //     }


    //   },
    //   error: (err) => {
    //     console.error('Error loading customer', err);
    //   }
    // });


  }
  getDealStageBar(DealUID: number) {
    this.api.getDealStage(DealUID).subscribe({
      next: (res) => {
        console.log('Contact from API:', res);
        this.dealStageBarDetails = res.ResponseList;
        console.log('deals bar from API:', this.dealStageBarDetails);
      },
      error: (err) => {
        console.error('Error loading customer', err);
      }
    });


  }
  toggleEdit(field: string) {
    this.isEditing[field] = !this.isEditing[field];
  }
  insertUser() {
    this.submitted = true;
    console.log('Payload being sent:', JSON.stringify(this.addUserMasterForm.value, null, 2));

    console.log(this.addUserMasterForm.value);

    this.api.insertResources(this.addUserMasterForm.value).subscribe({
      next: (res) => {
        console.log('User inserted successfully:', res);
        alert('User added successfully!');
        this.addUserMasterForm.reset(); // clear form after success (optional)
        this.modalRef?.hide();
        this.loadUserMaster();
        this.submitted = false;
      },
      error: (err) => {
        console.error('Error inserting customer:', err);
        alert('Failed to add customer');
      }
    });

  }
  editUser(ResourceUID: number) {

    this.api.getResourcesEdit(ResourceUID).subscribe({
      next: (res) => {
        console.log('edit deal from API:', res);
        // this.listResult = res.ResponseList;
        const createdDate = res.ResponseList[0].CreatedDateTime ? res.ResponseList[0].CreatedDateTime.split('T')[0] : '';
        const modifiedDate = res.ResponseList[0].ModifiedDateTime ? res.ResponseList[0].ModifiedDateTime.split('T')[0] : '';

        this.onDivisionChange1(res.ResponseList[0].DivisionUID);


        // populate form fields if API returns data
        this.updateUserMasterForm.patchValue({


          ResourceUID: res.ResponseList[0].ResourceUID || '',
          ResourceCode: res.ResponseList[0].ResourceCode || '',
          ResourceName: res.ResponseList[0].ResourceName || '',


          // Scalars
          DesignationUID: res.ResponseList[0].DesignationUID || '',
          WorkingLocationUID: res.ResponseList[0].WorkingLocationUID || '',
          ContactNo: res.ResponseList[0].ContactNo || '',
          EMailID: res.ResponseList[0].EMailID || '',
          IsSaleOwner: res.ResponseList[0].IsSaleOwner || false,
          IsLeadGenerator: res.ResponseList[0].IsLeadGenerator || false,
          IsAdmin: res.ResponseList[0].IsAdmin || false,
          IsReportingHead: res.ResponseList[0].IsReportingHead || false,
          IsFIC: res.ResponseList[0].IsFIC || false,
          UserID: res.ResponseList[0].UserID || '',
          UserPassword: res.ResponseList[0].UserPassword || '',
          CreatedDateTime: createdDate,
          CreatedByUID: res.ResponseList[0].CreatedByUID,
          CreatedBy: res.ResponseList[0].CreatedBy || '',
          ModifiedDateTime: modifiedDate,
          ModifiedByUID: res.ResponseList[0].ModifiedByUID,
          DivisionUID: res.ResponseList[0].DivisionUID,
          SubDivisionUID: res.ResponseList[0].SubDivisionUID,
          BranchUID: res.ResponseList[0].BranchUID,
          ReportingManagerUID: res.ResponseList[0].ReportingManagerUID,
          FICUID: res.ResponseList[0].FICUID,
          ModifiedBy: res.ResponseList[0].ModifiedBy || '',
          IsActive: res.ResponseList[0].IsActive ?? '',

        });
        console.log("patch-edit value", this.updateUserMasterForm.value)
        const el = document.getElementById('updateUserMasterModal');
        if (el) {
          this.modalRef = new Modal(el);
          this.modalRef.show();
          console.log("1")
        }

        // if accounts or emails come as arrays, rebuild form arrays

      },
      error: (err) => {
        console.error('Error loading customer', err);
      }
    });
  }
  updateUser() {
    console.log('Payload being sent:', JSON.stringify(this.updateUserMasterForm.value, null, 2));

    console.log(this.updateUserMasterForm.value);

    this.api.updateResources(this.updateUserMasterForm.value).subscribe({
      next: (res) => {

        alert('User updated successfully!');
        this.updateUserMasterForm.reset(); // clear form after success (optional)
        this.modalRef?.hide();
        this.loadUserMaster();
      },
      error: (err) => {
        console.error('Error inserting customer:', err);
        alert('Failed to add customer');
      }
    });

  }
  closeDeal() {
    this.dealStageListDetailsLength = 0;
    this.dealStageList = false;

  }
  RFQFinalStatusChange(event: any) {

    this.RFQFinStatusChange = event.target.value;
    console.log("this.RFQFinStatusChange", this.RFQFinStatusChange);
    if (this.RFQFinStatusChange === 'RFQ Lost') {
      this.dealStageForm.get('LostReason')?.enable();
    } else {
      this.dealStageForm.get('LostReason')?.disable();
      this.dealStageForm.get('LostReason')?.reset();
    }

  }
  onStageClick(stage: any) {
    // console.log("stage", stage)
    if (!stage.IsCompleted) {
      this.selectedStage = stage;
      this.StatusUID = stage.StatusUID;
      if (this.StatusUID == 6) {
        this.showDeal = true;

      } else {
        this.showDeal = false;
      }
      this.showPrompt = true;
      this.dealStageForm.patchValue({
        DealUID: stage.DealUID,
        UpdateStatusUID: stage.StatusUID,
        ModifiedByUID: 0,
      });
      console.log("this.dealStageForm", this.dealStageForm.value)
      return;

    }
  }




  closePrompt(save: boolean) {
    console.log("save values", save);
    console.log("this.dealStageForm-inside save", this.dealStageForm.value)
    console.log(this.dealStageForm.value);

    this.api.updateDealStage(this.dealStageForm.value).subscribe({
      next: (res) => {

        this.dealStageForm.reset(); // clear form after success (optional)
        this.promptInput = "";
        this.showPrompt = false;
        this.selectedStage = null;
        this.getDealStage(this.allDealUID)
      },
      error: (err) => {
        console.error('Error inserting customer:', err);
        alert('Failed to add customer');
        this.dealStageForm.reset(); // clear form after success (optional)
        this.promptInput = "";
        this.showPrompt = false;
        this.selectedStage = null;

      }
    });


  }
  closePromptFalse() {
    this.promptInput = "";
    this.showPrompt = false;
    this.selectedStage = null;
    this.dealStageForm.reset();

  }


  @HostListener('mousedown', ['$event'])
  onMouseDown(event: MouseEvent) {
    this.isDown = true;
    this.startX = event.pageX - this.el.nativeElement.offsetLeft;
    this.scrollLeft = this.el.nativeElement.scrollLeft;
  }

  @HostListener('mouseleave')
  @HostListener('mouseup')
  stopDrag() {
    this.isDown = false;
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.isDown) return;
    event.preventDefault();
    const x = event.pageX - this.el.nativeElement.offsetLeft;
    const walk = (x - this.startX) * 1; // speed factor
    this.el.nativeElement.scrollLeft = this.scrollLeft - walk;
  }
  reset() {

  }


  onKeyUp(event: KeyboardEvent) {
    const inputElement = event.target as HTMLInputElement;
    this.currentInput = inputElement.value; // Capture the typed value
    console.log(" this.currentInput", this.currentInput)
    this.resourceName_UM = inputElement.value;
  }

  onContactChangesInput() {
    const formValue = this.listUserMasterForm.get('contUID')?.value;
    const inputValue = formValue !== null && formValue !== undefined ? formValue : this.currentInput;

    if (inputValue) {
      console.log("Submitted input value:", inputValue);
      /// this.ListCustomerChanges(inputValue); // Pass the value (form or typed)
      this.applyList()
    } else {
      console.log("No input value available");
    }
  }
  onClearSelection() {
    this.resourceUID_UM = 0;
    this.resourceName_UM = 'null';
    this.applyList();

  }
  applyList() {
    this.loading = true;

    this.api.getResources(this.resourceUID_UM, this.loginresourceID, this.currentPage, this.recordsPerPage, this.resourceName_UM).subscribe({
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
  exportToExcel() {

    this.api.getResources(this.resourceUID_UM, this.loginresourceID, 1, this.recordsPerPage, this.resourceName_UM).subscribe({
      next: (res) => {
        if (res.ResponseList && res.ResponseList.length > 0) {
          this.listResultExcel = res.ResponseList;
          this.loading = false;
          const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.listResultExcel);
          const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
          const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
          this.saveAsExcelFile(excelBuffer, 'UserMaster_list');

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
}





