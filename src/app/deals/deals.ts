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
import { SharedService } from '../app/services/permission.service';
declare var $: any;
@Component({
  selector: 'app-deals',
  imports: [RouterModule, CommonModule, ReactiveFormsModule, FormsModule, NgSelectModule],
  templateUrl: './deals.html',
  styleUrl: './deals.css'
})
export class Deals {
  loading = false;
  submitted = false;
  dealStageListPreviewStatus: boolean = false;
  addDealForm: FormGroup;
  updateDealForm: FormGroup;
  listDealForm: FormGroup;
  searchDealForm: FormGroup;
  // customerUpdateForm: FormGroup;
  // Pagination variables
  currentPage: number = 1;
  recordsPerPage: number = 15;

  totalRecords: number = 0;
  totalPages: number = 1;
  //excel download variables
  totalrowExcel: any = 10000;
  listResultExcel: any;
  //

  private modalRef?: Modal;
  showModal = false;
  listResult: any;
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
  getBussLocLookup: any;
  getSourLookup: any;
  getLossReasLookup: any;
  CustomerValue: any;
  DivisionValue: any;
  dealStatus: { DealStatus: string; }[];
  paymentStatus: { PaymentStatus: string; }[];
  toastMessage: string = '';
  resultDEALStage: any;
  DealStageVariable: any = 0;
  editDealUID: any;
  lostReasonVal: any;
  today: any;
  FICList: any;
  resourceID: any;
  resourcePassword: string | null;
  DivisionValueList: any = 0;
  SubDivisionValueList: any = 0;
  LeadGeneratorValueList: any = 0;
  SalesOwnerValueList: any = 0;
  dealStatusUID: any = 0;
  getDealsCountSummary: any;
  OpenDealCount: any;
  LeadCount: any;
  RFQReceivedCount: any;
  RFQSubmittedCount: any;
  OrderUnderFinalizationCount: any;
  OrderFinalizedByCustomerCount: any;
  RFQWonCount: any;
  RFQLostCount: any;
  listResultLength: any;
  activeIndex = 0; // default -> OpenDeal
  Search_Values: any = 'null';
  loginresourceID: string | null;
  DealStageVariableEditTime: any;
  menuSummary: any[] = [];
  menuSummaryAdd: any;
  menuSummaryDelete: any;
  menuSummaryEdit: any;
  menuSummaryEnable: any;
  menuSummaryVisible: any;
  menuSummaryDownload: any;


  dealStages: any;
    //Invoice Show Permission
  dealStageCheckboxForm: FormGroup;
  checkbox_ID_SingleParameter_invoiceShow_Value: any;
  Checkbox_value_invoiceShow: any;
  CheckBox_DynamicArrayList_invoiceShowPermission: any[]=[];
  typeConvertionString_invoiceShowPermission: any;
  invoiceShowPermission_EditOnLoad_Values: any;
  invoiceShowPermission_List: any;
  invoiceShowPermission_List1: any;
  invoiceShowResult: any;
  ShowPermission_BillID: any;
  taxAmtstate: any;

  constructor(private fb: FormBuilder, private api: Server, private cdr: ChangeDetectorRef, private sharedService: SharedService) {
    this.modalRef?.hide();
    this.loginresourceID = localStorage.getItem("ResourceUID");
    const today = new Date().toISOString().split('T')[0];
    this.resourceID = localStorage.getItem("ResourceUID");
    this.resourcePassword = localStorage.getItem("loginpassword");
    this.getLookupList();
    this.DealTenureList = [{ DealTenure: 'Per Month' }, { DealTenure: 'Per Year' }];
    this.BusinessTypeList = [{ BusinesstType: 'New Business' }, { BusinesstType: 'Existing Business-Renewal' }, { BusinesstType: 'Existing Business-Upgrade' }, { BusinesstType: 'Others' }];
    this.RatingList = [{ Rating: 'Hot' }, { Rating: 'Medium' }, { Rating: 'Cold' }];
    this.CurrencyList = [{ Currency: 'INR' }];
    this.RFQWonStatus = [{ RFQFinalStatus: 'RFQ Won' }, { RFQFinalStatus: 'RFQ Lost' }];
    this.dealStatus = [{ DealStatus: 'Active' }, { DealStatus: 'InActive' }];
    this.paymentStatus = [{ PaymentStatus: 'Online' }, { PaymentStatus: 'Offline' }];

    this.addDealForm = this.fb.group({
      DealName: ['', Validators.required],
      Currency: ['', Validators.required],
      // Scalars
      DealValue: ['', Validators.required],
      DealTenure: ['', Validators.required],
      DealStage: ['', Validators.required],
      DealStageUID: ['', Validators.required],
      DealStageUpdatedDateTime: [today, Validators.required],//
      CustomerUID: ['', Validators.required],
      CustomerName: ['', Validators.required],//
      ContactUID: ['', Validators.required],
      ContactPersonName: ['', Validators.required],//
      SalesOwnerUID: ['', Validators.required],
      SalesOwner: ['', Validators.required],//

      LeadGeneratorUID: ['', Validators.required],
      LeadGenerator: ['', Validators.required],//
      CrossSellingOwnerUID: [0],
      CrossSellingOwner: [''],//
      CrossSellingWeightage: [0],

      DivisionUID: ['', Validators.required],
      Division: ['', Validators.required],//
      SubDivisionUID: ['', Validators.required],
      SubDivision: ['', Validators.required],//
      BranchUID: ['', Validators.required],
      Branch: ['', Validators.required],//
      BusinessLocationUID: ['', Validators.required],
      BusinessRealizationMonth: [today],
      CustomerValue: ['', Validators.required],
      PaymentStatus: ['', Validators.required],
      ExpectedCloseDate: [today, Validators.required],
      ActualClosedDate: [today, Validators.required],
      BusinesstType: ['', Validators.required],
      IndustryTypeUID: ['', Validators.required],
      IndustryType: ['', Validators.required],//
      Commodity: [''],
      CargoTypeUID: [0],
      CargoType: ['', Validators.required],//

      Rating: ['', Validators.required],
      DealStatus: ['', Validators.required],
      Probability: ['', Validators.required],
      SourceUID: ['', Validators.required],
      Age: [0, Validators.required],
      LastActivityDate: [today, Validators.required],
      RecentNote: [''],

      IsActive: [true],
      // Dates and IDs

      LostReasonUID: [0],

      CreatedByUID: [ this.resourceID, Validators.required]

    });

    this.updateDealForm = this.fb.group({
      DealName: ['', Validators.required],
      DealUID: [''],
      Currency: [''],
      // Scalars
      DealValue: [''],
      DealTenure: [''],
      DealStage: [''],//
      DealStageUID: [''],
      DealStageUpdatedDateTime: [today],//
      CustomerUID: [''],
      CustomerName: [''],//
      ContactUID: [''],
      ContactPersonName: [''],//
      SalesOwnerUID: [''],
      SalesOwner: [''],//

      LeadGeneratorUID: [''],
      LeadGenerator: [''],//
      CrossSellingOwnerUID: [0],
      CrossSellingOwner: [''],//
      CrossSellingWeightage: [0],
      DivisionUID: [''],
      Division: [''],//
      SubDivisionUID: [''],
      SubDivision: [''],//
      BranchUID: [''],
      Branch: [''],//
      BusinessLocationUID: [''],
      BusinessRealizationMonth: [today],
      CustomerValue: [''],
      PaymentStatus: [''],
      ExpectedCloseDate: [today],
      ActualClosedDate: [today],
      BusinesstType: [''],
      IndustryTypeUID: [''],
      IndustryType: [''],//
      Commodity: [''],
      CargoTypeUID: [0],
      CargoType: [''],//

      Rating: [''],
      DealStatus: [''],
      Probability: [''],
      SourceUID: [''],
      Age: [0],
      LastActivityDate: [today],
      RecentNote: [''],

      IsActive: [true],
      // Dates and IDs

      LostReasonUID: [0],

      CreatedByUID: [ this.resourceID]

    });
    this.updateDealForm.get('DealStageUID')?.valueChanges.subscribe(value => {
      this.DealStageVariable = value;
      this.toggleLostReasonValidator(this.DealStageVariable);
    });

    this.dealStageForm = this.fb.group({
      DealUID: [''],
      UpdateStatusUID: [''],
      ModifiedByUID: [''],
      ActionDate: ['', Validators.required],
      LostReason: [''],
      // LostReason: [{ value: '', disabled: true }], // initially disabled
      RFQFinalStatus: ['', Validators.required],
      // RFQStatus: [''],

    });
    this.listDealForm = this.fb.group({
      DivisionUID: [0],
      SubDivisionUID: [0],
      LeadGeneratorUID: [0],
      SalesOwnerUID: [0],


    });
    this.searchDealForm = this.fb.group({
      searchDealbar: [''],
    });
    this.dealStageCheckboxForm = this.fb.group({
      selectAll: [false],
      stages: this.fb.array([])
    });



    this.loadDeals();
    this.getDealsCount();
  }
  ngOnInit() {
    this.sharedService.menuSummary$.subscribe(data => {
      if (data && data.length > 2) {   // ✅ check that data exists and has at least 3 items
        this.menuSummary = data[2].SubMenuList;
        // console.log('this.menuSummary', this.menuSummary);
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
  setActive(index: number) {
    this.activeIndex = index;
  }
  getDealsCount() {
    this.api.getDealsCountSummary(this.DivisionValueList, this.SubDivisionValueList, this.LeadGeneratorValueList, this.SalesOwnerValueList, this.resourceID, this.Search_Values).subscribe({
      next: (res) => {

        this.getDealsCountSummary = res.ResponseList;
        // console.log("getDealsCountSummary", this.getDealsCountSummary);
        // console.log("hhh", this.getDealsCountSummary[0].DealsCount);


        this.OpenDealCount = this.getDealsCountSummary[0].DealsCount;
        this.LeadCount = this.getDealsCountSummary[1].DealsCount;
        this.RFQReceivedCount = this.getDealsCountSummary[2].DealsCount;
        this.RFQSubmittedCount = this.getDealsCountSummary[3].DealsCount;
        this.OrderUnderFinalizationCount = this.getDealsCountSummary[4].DealsCount;
        this.OrderFinalizedByCustomerCount = this.getDealsCountSummary[5].DealsCount;
        this.RFQWonCount = this.getDealsCountSummary[6].DealsCount;
        this.RFQLostCount = this.getDealsCountSummary[7].DealsCount;
      }
    });


  }
  reset() {
    this.Search_Values = 'null';
    this.dealStatusUID = 0;
    this.DivisionValueList = 0;
    this.SubDivisionValueList = 0;
    this.LeadGeneratorValueList = 0;
    this.SalesOwnerValueList = 0;
    this.currentPage = 1;
    this.onSearchClear({});

    this.listDealForm.get('DivisionUID')?.setValue(null);
    this.listDealForm.get('SubDivisionUID')?.setValue(null);
    this.listDealForm.get('LeadGeneratorUID')?.setValue(null);
    this.listDealForm.get('SalesOwnerUID')?.setValue(null);
    this.searchDealForm.get('searchDealbar')?.setValue(null);

    this.listDealForm.reset({
      DivisionUID: [0],
      SubDivisionUID: [0],
      LeadGeneratorUID: [0],
      SalesOwnerUID: [0],
    });
    this.searchDealForm.reset({
      searchDealbar: ['']
    });
    this.applyList();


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
  applyListValue(currentValue: any) {
    this.dealStatusUID = currentValue;
    this.applyList();

  }
  applyList() {

    this.api.getDeals(this.dealStatusUID, this.DivisionValueList, this.SubDivisionValueList, this.LeadGeneratorValueList,
      this.SalesOwnerValueList, this.resourceID, this.currentPage,
      this.recordsPerPage, this.Search_Values).subscribe({
        next: (res) => {
          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResult = res.ResponseList;
            this.listResultLength = res.ResponseList.length;
            this.totalRecords = res.ResponseList[0].TotalNoofRecords;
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
    this.getDealsCount();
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
  ListDivisionChange(event: any) {
    this.DivisionValueList = event.target.value;
    this.api.getSubDivisionLookup(this.DivisionValueList).subscribe({
      next: (res) => {

        this.getSubDivisionLookupList = res.ResponseList;
      }
    });

  }
  ListSubDivisionChange(event: any) {
    this.SubDivisionValueList = event.target.value;

  }
  ListLeadGeneratorChangeX(event: any) {
    console.log("event77", event);
    this.LeadGeneratorValueList = event.target.value;
    console.log("this.LeadGeneratorValueList77", this.LeadGeneratorValueList);

  }
  ListLeadGeneratorChange(value: any) {
    this.LeadGeneratorValueList = value.ResourceUID;
  }
  onClearLeadGenerator() {
    this.LeadGeneratorValueList = 0;

  }
  ListSalesOwnerChangex(event: any) {
    this.SalesOwnerValueList = event.target.value;

  }
  ListSalesOwnerChange(value: any) {
    this.SalesOwnerValueList = value.ResourceUID;

  }
  onClearSalesOwner() {
    this.SalesOwnerValueList = 0;

  }
  openProgrammatically() {
    const el = document.getElementById('addDealModal');


    if (el) {
      this.modalRef = new Modal(el);
      this.modalRef.show();
      // console.log("1")
    }
  }
  ChangeDealStage(event: any) {
    this.DealStageVariable = event.target.value;
    if (this.DealStageVariableEditTime > this.DealStageVariable) {
      alert('Deal Stage Wrong Selection!');

      return; // stop here
    }

    console.log("this.DealStageVariable-on change", this.DealStageVariable);
    this.toggleLostReasonValidator(this.DealStageVariable);



  }
  ChangeDealStageDo(value: any) {
    this.DealStageVariable = value;
    console.log("this.DealStageVariable-on change", this.DealStageVariable);
    this.toggleLostReasonValidator(this.DealStageVariable);



  }
  toggleLostReasonValidator(dealStage: number) {
    console.log("toggle-dealStage", dealStage);
    const lostReasonControl = this.updateDealForm.get('LostReasonUID');
    if (lostReasonControl) {
      if (dealStage == 7) {
        // alert('set');
        lostReasonControl.setValidators([Validators.required]);
      } else {
        lostReasonControl.clearValidators();
      }
      // Re-run validation to apply the new rules
      lostReasonControl.updateValueAndValidity();
    }
    this.cdr.detectChanges();
  }
  onClearCustomer() {
    this.CustomerValue = null;
  }

  onCustomerChange(value: any) {
    this.addDealForm.get('ContactUID')?.setValue(null);

    // console.log("customeruid value",value)
    if (value) {
      this.CustomerValue = value.CustomerUID;
      //  console.log('Selected Customer:', value);
      this.api.getContactLookup(this.CustomerValue, this.loginresourceID).subscribe({
        next: (res) => {
          //  console.log('ContactLookupList from API:', res);
          this.ContactLookupList = res.ResponseList;
        }
      });
    } else {
      this.CustomerValue = null;
      // console.log('Selection cleared');
    }
  }
  onCustomerChangeEdit(value: any) {
    this.updateDealForm.get('ContactUID')?.setValue(null);

    // Clear the array that populates the Contact dropdown
    this.ContactLookupList = [];

    // console.log("customeruid value",value)
    if (value) {
      this.CustomerValue = value.CustomerUID;
      //  console.log('Selected Customer:', value);
      this.api.getContactLookup(this.CustomerValue, this.loginresourceID).subscribe({
        next: (res) => {
          //  console.log('ContactLookupList from API:', res);
          this.ContactLookupList = res.ResponseList;
        }
      });
    } else {
      this.CustomerValue = null;
      // console.log('Selection cleared');
    }
  }
  onCustomerChange1(value: any) {

    if (value) {

      this.api.getContactLookup(value, this.loginresourceID).subscribe({
        next: (res) => {
          //   console.log('ContactLookupList from API:', res);
          this.ContactLookupList = res.ResponseList;
        }
      });
    } else {
      this.CustomerValue = null;
      // console.log('Selection cleared');
    }
  }
  onDivisionChange(value: any) {
    // console.log('division,value',value);
    this.addDealForm.get('SubDivisionUID')?.setValue(null);
    this.addDealForm.get('BranchUID')?.setValue(null);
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
    this.updateDealForm.get('SubDivisionUID')?.setValue(null);
    this.updateDealForm.get('BranchUID')?.setValue(null);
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
  getLookupList() {

    this.api.getCargoTypeLookup().subscribe({
      next: (res) => {
        //  console.log('CargoTypeLookupList from API:', res);
        this.CargoTypeLookupList = res.ResponseList;
      }
    });

    this.api.getDealStagesLookup().subscribe({
      next: (res) => {
        // console.log('getDealStagesLookup from API:', res);
        this.getDealStagesLookupList = res.ResponseList;
         console.log('getDealStagesLookup from API:', res);
         this.dealStages = res;
      }
    });
    this.api.getDivisionLookup().subscribe({
      next: (res) => {
        // console.log('getDivisionLookupList from API:', res);
        this.getDivisionLookupList = res.ResponseList;
      }
    });

    this.api.getIndustryTypeLookup().subscribe({
      next: (res) => {
        //  console.log('getIndustryTypeLookup from API:', res);
        this.getIndustryTypeLookupList = res.ResponseList;
      }
    });


    this.api.getAccountLookup().subscribe({
      next: (res) => {
        // console.log('getAccountLookup from API:', res);
        this.getAccountLookupList = res.ResponseList;
      }
    });

    this.api.getUserByUserTypeLookup(1).subscribe({
      next: (res) => {
        // console.log('getSalesOwnerList from API:', res);
        this.getSalesOwnerList = res.ResponseList;
      }
    });
    this.api.getUserByUserTypeLookup(2).subscribe({
      next: (res) => {
        //  console.log('getLeadGeneratorList from API:', res);
        this.getLeadGeneratorList = res.ResponseList;
      }
    });
    this.api.getUserByUserTypeLookup(3).subscribe({
      next: (res) => {
        //  console.log('getCrossSellingOwnerList from API:', res);
        this.getCrossSellingOwnerList = res.ResponseList;
      }
    });
    this.api.getUserByUserTypeLookup(4).subscribe({
      next: (res) => {
        //  console.log('getReportingHeadList from API:', res);
        this.getReportingHeadList = res.ResponseList;
      }
    });
    this.api.getUserByUserTypeLookup(5).subscribe({
      next: (res) => {
        //  console.log('getReportingHeadList from API:', res);
        this.FICList = res.ResponseList;
      }
    });
    this.api.getBusinessLocationLookup().subscribe({
      next: (res) => {
        // console.log('getBusinessLocationLookup from API:', res);
        this.getBussLocLookup = res.ResponseList;
      }
    });
    this.api.getSourceLookup().subscribe({
      next: (res) => {
        // console.log('getSourceLookup from API:', res);
        this.getSourLookup = res.ResponseList;
      }
    });
    this.api.getLossReasonLookup().subscribe({
      next: (res) => {
        // console.log('getLossReasonLookup from API:', res);
        this.getLossReasLookup = res.ResponseList;
      }
    });

  }
  closeProgrammatically() {
    this.modalRef?.hide();
  }
  loadDeals() {
    this.loading = true;

    this.api.getDeals(this.dealStatusUID, this.DivisionValueList, this.SubDivisionValueList, this.LeadGeneratorValueList, this.SalesOwnerValueList, this.resourceID, this.currentPage,
      this.recordsPerPage, this.Search_Values).subscribe({
        next: (res) => {
          // console.log('getSubDivisionLookup from API:', res);


          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResult = res.ResponseList;
            this.listResultLength = res.ResponseList.length;
            this.totalRecords = res.ResponseList[0].TotalNoofRecords;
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
          this.cdr.detectChanges();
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
  getDealStage(DealUID: number) {
    this.dealStageListPreviewStatus = !this.dealStageListPreviewStatus;
    // return false;
    console.log("this.dealStageListPreviewStatus", this.dealStageListPreviewStatus);

    this.allDealUID = DealUID;
    this.getDealStageBar(DealUID);
    this.api.getDealsByDealUID(DealUID).subscribe({
      next: (res) => {
        // console.log('Contact from API:', res);
        this.dealStageListDetails = res.ResponseList;
        this.dealStageListDetailsLength = res.ResponseList.length;

        console.log("this.dealStageListPreviewStatus-success", this.dealStageListPreviewStatus);
        this.cdr.detectChanges();
        // console.log("this.dealStageListDetailsLength", this.dealStageListDetailsLength);
        if (this.dealStageListDetailsLength == 0) {
          this.dealStageList = false;

        } else {
          this.dealStageList = true;


        }


      },
      error: (err) => {
        // console.error('Error loading customer', err);
      }
    });


  }
  getDealStageBar(DealUID: number) {
    this.api.getDealStage(DealUID).subscribe({
      next: (res) => {
        // console.log('Contact from API:', res);
        this.dealStageBarDetails = res.ResponseList;
        // console.log('deals bar from API:', this.dealStageBarDetails);
      },
      error: (err) => {
        //  console.error('Error loading customer', err);
      }
    });


  }
  toggleEdit(field: string) {
    this.isEditing[field] = !this.isEditing[field];
  }
  insertDeal() {
    this.submitted = true;
    this.loading = true;


    this.api.insertDeal(this.addDealForm.value).subscribe({
      next: (res) => {

        const today = new Date().toISOString().split('T')[0];
        this.getDealsCount();
        this.addDealForm.reset({
          DealName: ['', Validators.required],
          Currency: ['', Validators.required],
          // Scalars
          DealValue: ['', Validators.required],
          DealTenure: ['', Validators.required],
          DealStage: ['', Validators.required],
          DealStageUID: ['', Validators.required],
          DealStageUpdatedDateTime: [today, Validators.required],//
          CustomerUID: ['', Validators.required],
          CustomerName: ['', Validators.required],//
          ContactUID: ['', Validators.required],
          ContactPersonName: ['', Validators.required],//
          SalesOwnerUID: ['', Validators.required],
          SalesOwner: ['', Validators.required],//

          LeadGeneratorUID: ['', Validators.required],
          LeadGenerator: ['', Validators.required],//
          CrossSellingOwnerUID: [0],
          CrossSellingOwner: [''],//
          CrossSellingWeightage: [0],
          DivisionUID: ['', Validators.required],
          Division: ['', Validators.required],//
          SubDivisionUID: ['', Validators.required],
          SubDivision: ['', Validators.required],//
          BranchUID: ['', Validators.required],
          Branch: ['', Validators.required],//
          BusinessLocationUID: ['', Validators.required],
          BusinessRealizationMonth: [today],
          CustomerValue: ['', Validators.required],
          PaymentStatus: ['', Validators.required],
          ExpectedCloseDate: [today, Validators.required],
          ActualClosedDate: [today, Validators.required],
          BusinesstType: ['', Validators.required],
          IndustryTypeUID: ['', Validators.required],
          IndustryType: ['', Validators.required],//
          Commodity: [''],
          CargoTypeUID: [0],
          CargoType: ['', Validators.required],//

          Rating: ['', Validators.required],
          DealStatus: ['', Validators.required],
          Probability: ['', Validators.required],
          SourceUID: ['', Validators.required],
          Age: [0, Validators.required],
          LastActivityDate: [today, Validators.required],
          RecentNote: [''],

          IsActive: [true],
          // Dates and IDs

          LostReasonUID: [0],

          CreatedByUID: [ this.resourceID, Validators.required]


        });
        this.modalRef?.hide();
        this.loadDeals();
        this.submitted = false;
        this.loading = false;
        this.toastMessage = '✅ Success: Deal List Inserted successfully!';
        this.showToast('successToast'); // ✅ Success toast
      },
      error: (err) => {
        //  console.error('Error inserting customer:', err);
        // alert('Failed to add customer,Give all Fields');
        this.toastMessage = '❌ Error: Could not save Deal!';
        this.showToast('errorToast'); // ❌ Error toast
      }
    });

  }
  editDeal(DealUID: number) {
    this.loading = true;
    this.editDealUID = DealUID;

    this.api.getDealsByDealUID(DealUID).subscribe({
      next: (res) => {
        //  console.log('edit deal from API:', res);
        this.loading = false;
        // this.listResult = res.ResponseList;
        const createdDate = res.ResponseList[0].CreatedDateTime ? res.ResponseList[0].CreatedDateTime.split('T')[0] : '';
        const modifiedDate = res.ResponseList[0].ModifiedDateTime ? res.ResponseList[0].ModifiedDateTime.split('T')[0] : '';

        const DealStageUpdatedDateTime = res.ResponseList[0].DealStageUpdatedDateTime ? res.ResponseList[0].DealStageUpdatedDateTime.split('T')[0] : '';
        const ExpectedCloseDate = res.ResponseList[0].ExpectedCloseDate ? res.ResponseList[0].ExpectedCloseDate.split('T')[0] : '';
        const ActualClosedDate = res.ResponseList[0].ActualClosedDate ? res.ResponseList[0].ActualClosedDate.split('T')[0] : '';
        const BusinessRealizationMonth = res.ResponseList[0].BusinessRealizationMonth ? res.ResponseList[0].BusinessRealizationMonth.split('T')[0] : '';
        const LastActivityDate = res.ResponseList[0].LastActivityDate ? res.ResponseList[0].LastActivityDate.split('T')[0] : '';
        this.onCustomerChange1(res.ResponseList[0].CustomerUID);
        this.onDivisionChange1(res.ResponseList[0].DivisionUID);
        this.DealStageVariable = res.ResponseList[0].DealStageUID;
        this.DealStageVariableEditTime = res.ResponseList[0].DealStageUID;
        console.log("this.DealStageVariable-edit", this.DealStageVariable);

        // populate form fields if API returns data
        this.updateDealForm.patchValue({


          DealUID: res.ResponseList[0].DealUID || '',
          DealName: res.ResponseList[0].DealName || '',
          Currency: res.ResponseList[0].Currency || '',


          // Scalars
          DealValue: res.ResponseList[0].DealValue || '',
          DealTenure: res.ResponseList[0].DealTenure || '',
          DealStageUID: res.ResponseList[0].DealStageUID || '',
          DealStage: res.ResponseList[0].DealStage || '',
          DealStageUpdatedDateTime: DealStageUpdatedDateTime,
          CustomerUID: res.ResponseList[0].CustomerUID || '',
          CustomerName: res.ResponseList[0].CustomerName || '',
          ContactUID: res.ResponseList[0].ContactUID || '',
          ContactPersonName: res.ResponseList[0].ContactPersonName || '',
          SalesOwnerUID: res.ResponseList[0].SalesOwnerUID || '',
          SalesOwner: res.ResponseList[0].SalesOwner || '',
          LeadGeneratorUID: res.ResponseList[0].LeadGeneratorUID || '',
          LeadGenerator: res.ResponseList[0].LeadGenerator || '',
          CrossSellingOwnerUID: res.ResponseList[0].CrossSellingOwnerUID || 0,

          CrossSellingOwner: res.ResponseList[0].CrossSellingOwner || '',
          CrossSellingWeightage: res.ResponseList[0].CrossSellingWeightage || 0,
          DivisionUID: res.ResponseList[0].DivisionUID || '',
          Division: res.ResponseList[0].Division || '',
          SubDivisionUID: res.ResponseList[0].SubDivisionUID || 0,
          SubDivision: res.ResponseList[0].SubDivision || '',
          BranchUID: res.ResponseList[0].BranchUID || '',
          Branch: res.ResponseList[0].Branch || '',
          BusinessLocationUID: res.ResponseList[0].BusinessLocationUID || '',
          BusinessRealizationMonth: BusinessRealizationMonth,
          CustomerValue: res.ResponseList[0].CustomerValue || 0,
          PaymentStatus: res.ResponseList[0].PaymentStatus || '',
          ExpectedCloseDate: ExpectedCloseDate,
          ActualClosedDate: ActualClosedDate,

          BusinesstType: res.ResponseList[0].BusinesstType || '',
          IndustryTypeUID: res.ResponseList[0].IndustryTypeUID || '',
          IndustryType: res.ResponseList[0].IndustryType || '',
          Commodity: res.ResponseList[0].Commodity || '',
          CargoTypeUID: res.ResponseList[0].CargoTypeUID || 0,
          CargoType: res.ResponseList[0].CargoType || '',
          Rating: res.ResponseList[0].Rating || '',
          DealStatus: res.ResponseList[0].DealStatus || '',
          Probability: res.ResponseList[0].Probability || 0,
          SourceUID: res.ResponseList[0].SourceUID || '',
          Age: res.ResponseList[0].Age || 0,

          LastActivityDate: LastActivityDate,
          RecentNote: res.ResponseList[0].RecentNote || '',
          LostReasonUID: res.ResponseList[0].LostReasonUID || 0,

          IsActive: res.ResponseList[0].IsActive ?? '',

          // Dates and IDs
          CreatedDateTime: createdDate,
          CreatedByUID: res.ResponseList[0].CreatedByUID ||  this.resourceID,
          CreatedBy: res.ResponseList[0].CreatedBy || '',
          ModifiedDateTime: modifiedDate,
          ModifiedByUID: res.ResponseList[0].ModifiedByUID || '0',
          ModifiedBy: res.ResponseList[0].ModifiedBy || '',


        });
        this.cdr.detectChanges();
        // console.log("patch-edit value", this.updateDealForm.value)
        const el = document.getElementById('updateDealModal');
        if (el) {
          this.modalRef = new Modal(el);
          this.modalRef.show();
          //  console.log("1")
        }
        this.DealStageVariable = res.ResponseList[0].DealStageUID;
        this.ChangeDealStageDo(this.DealStageVariable);
        this.cdr.detectChanges();


      },
      error: (err) => {
        // console.error('Error loading customer', err);
        this.toastMessage = '❌ Error: loading deal!';
        this.showToast('errorToast'); // ❌ Error toast
      }
    });


  }
  updateDeal() {
    this.submitted = true;
    this.loading = true;
    console.log("this.DealStageVariable",this.DealStageVariable);
     this.lostReasonVal = this.updateDealForm.value.LostReasonUID ? this.updateDealForm.value.LostReasonUID : 0;
  console.log("this.lostReasonVal",this.lostReasonVal);
    if (this.DealStageVariableEditTime > this.DealStageVariable) {
      alert('Deal Stage Wrong Selection!');

      return; // stop here
    }
  
    if (this.lostReasonVal ==0 && this.DealStageVariable == 7) {
      alert('Lost Reason Missing!');

      return; // stop here
    } else {
      this.today = new Date().toISOString().split('T')[0];
      this.api.updateDeal(this.updateDealForm.value).subscribe({
        next: (res) => {


         

          const ob = {
            "DealUID": this.editDealUID,
            "UpdateStatusUID": this.DealStageVariable,
            "ModifiedByUID": 0,
            "ActionDate": this.today,
            "LostReasonUID": this.lostReasonVal,

          }


          this.api.updateDealStage(ob).subscribe({
            next: (res) => {

            },
            error: (err) => {
              console.log("errrr", err)

            }
          });

          this.toastMessage = '✅ Success: Deal Updated!';
          this.getDealsCount();
          this.showToast('successToast'); // ✅ Success toast

          const today = new Date().toISOString().split('T')[0];
          console.log("today value", today);
          this.updateDealForm.reset({
            DealName: ['', Validators.required],
            DealUID: [''],
            Currency: [''],
            // Scalars
            DealValue: [''],
            DealTenure: [''],
            DealStage: [''],//
            DealStageUID: [''],
            DealStageUpdatedDateTime: [today],//
            CustomerUID: [''],
            CustomerName: [''],//
            ContactUID: [''],
            ContactPersonName: [''],//
            SalesOwnerUID: [''],
            SalesOwner: [''],//

            LeadGeneratorUID: [''],
            LeadGenerator: [''],//
            CrossSellingOwnerUID: [0],
            CrossSellingOwner: [''],//
            CrossSellingWeightage: [0],
            DivisionUID: [''],
            Division: [''],//
            SubDivisionUID: [''],
            SubDivision: [''],//
            BranchUID: [''],
            Branch: [''],//
            BusinessLocationUID: [''],
            BusinessRealizationMonth: [today],
            CustomerValue: [''],
            PaymentStatus: [''],
            ExpectedCloseDate: [today],
            ActualClosedDate: [today],
            BusinesstType: [''],
            IndustryTypeUID: [''],
            IndustryType: [''],//
            Commodity: [''],
            CargoTypeUID: [0],
            CargoType: [''],//

            Rating: [''],
            DealStatus: [''],
            Probability: [''],
            SourceUID: [''],
            Age: [''],
            LastActivityDate: [today],
            RecentNote: [''],

            IsActive: [true],
            // Dates and IDs

            LostReasonUID: [0],

            CreatedByUID: [ this.resourceID]



          });
          this.modalRef?.hide();

          this.loadDeals();
          this.submitted = false;
          this.loading = false;

        },
        error: (err) => {

          this.toastMessage = '❌ Error: Updating Deal!';
          this.showToast('errorToast'); // ❌ Error toast
        }
      });

    }



  }
  callDealStageByDeal() {
    this.api.getDealStage(this.DealStageVariable).subscribe({
      next: (res) => {
        this.resultDEALStage = res.ResponseList;
        console.log("this.resultDEALStage", this.resultDEALStage);

      },
      error: (err) => {

      }
    });

  }
  closeDeal() {
    this.dealStageListDetailsLength = 0;
    this.dealStageList = false;
    this.dealStageListPreviewStatus = !this.dealStageListPreviewStatus;

  }
  RFQFinalStatusChange(event: any) {

    this.RFQFinStatusChange = event.target.value;
    // console.log("this.RFQFinStatusChange", this.RFQFinStatusChange);
    if (this.RFQFinStatusChange === 'RFQ Lost') {
      this.dealStageForm.get('LostReason')?.enable();
    } else {
      this.dealStageForm.get('LostReason')?.disable();
      this.dealStageForm.get('LostReason')?.reset();
    }

  }
  onStageClick(stage: any) {
    // console.log("stage", stage)
    return;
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
      // console.log("this.dealStageForm", this.dealStageForm.value)
      return;

    }
  }




  closePrompt(save: boolean) {

    this.api.updateDealStage(this.dealStageForm.value).subscribe({
      next: (res) => {
        //  console.log('Deal Stage updated successfully:', res);
        // alert('Deal Stage updated successfully!');
        this.toastMessage = '✅ Success: Deal Updated!';
        this.showToast('successToast'); // ✅ Success toast
        this.dealStageForm.reset(); // clear form after success (optional)
        this.promptInput = "";
        this.showPrompt = false;
        this.selectedStage = null;
        this.getDealStage(this.allDealUID)
      },
      error: (err) => {
        //  console.error('Error inserting customer:', err);
        //  alert('Failed to add customer');
        this.toastMessage = '❌ Error: Updating Deal!';
        this.showToast('errorToast'); // ❌ Error toast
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
  exportToExcel(){
     const el = document.getElementById('excelModal');
    if (el) {
      this.modalRef = new Modal(el);
      this.modalRef.show();
      // console.log("1")
    }
  

  }

  exportToExcel1() {
    console.log("this.CheckBox_DynamicArrayList_invoiceShowPermission",this.CheckBox_DynamicArrayList_invoiceShowPermission);
   
   const dealStatusUID = this.CheckBox_DynamicArrayList_invoiceShowPermission?.length > 0
  ? this.CheckBox_DynamicArrayList_invoiceShowPermission.join(',')
  : null;
   
    const exportFilters = {
  DealStatusUID: dealStatusUID, // [2,6,8]
  DivisionUID: this.DivisionValueList,
  SubDivisionUID: this.SubDivisionValueList ,
  LeadGeneratorUID: this.LeadGeneratorValueList ,
  SaleOwnerUID: this.SalesOwnerValueList ,
  ResourceUID: this.resourceID ,
  DealName: this.Search_Values 
};

 
    
    this.api.getExportDeals(exportFilters).subscribe({
        next: (res) => {
          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResultExcel = res.ResponseList;
            //  console.log("this.listResultExcel", this.listResultExcel);
            const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.listResultExcel);
            const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
            const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            this.saveAsExcelFile(excelBuffer, 'deal_list');


          } else {

          }
        }
      });
  }

  saveAsExcelFile(buffer: any, fileName: string) {
    const data: Blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + '.xlsx');
  }

   InvoiceShowCHK(data: any, event: any) {
    //  console.log("List - Checkbox ID", data);
    this.checkbox_ID_SingleParameter_invoiceShow_Value = data;
    this.Checkbox_value_invoiceShow = event.target.checked;
    // console.log(this.Checkbox_value_invoiceShow)
    if (this.Checkbox_value_invoiceShow) {

      this.CheckBox_DynamicArrayList_invoiceShowPermission.push(Number(data));
      this.CheckBox_DynamicArrayList_invoiceShowPermission.join(',');
      this.CheckBox_DynamicArrayList_invoiceShowPermission.sort();
        console.log("Final check After checkbox selected list", this.CheckBox_DynamicArrayList_invoiceShowPermission);

    }
    else {
      const index: number = this.CheckBox_DynamicArrayList_invoiceShowPermission.indexOf(data);
      //   console.log(index)
      if (index == -1) {
        this.CheckBox_DynamicArrayList_invoiceShowPermission.splice(index, 1);
      } else {
        this.CheckBox_DynamicArrayList_invoiceShowPermission.splice(index, 1);
      }
         console.log("Final check After  de-selected list", this.CheckBox_DynamicArrayList_invoiceShowPermission)
    }
   // this.typeConvertionString_invoiceShowPermission = this.CheckBox_DynamicArrayList_invoiceShowPermission.toString();

    //  console.log("Final check After Selected/Deselected selected list--m", this.typeConvertionString_invoiceShowPermission)

  }


}
