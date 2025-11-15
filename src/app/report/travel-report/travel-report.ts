import { Component, ChangeDetectorRef } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';

import { Server } from '../../app/services/server';
import { NgSelectModule } from '@ng-select/ng-select';
import * as bootstrap from 'bootstrap';

import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import { SharedService } from '../../app/services/permission.service';


@Component({
  selector: 'app-travel-report',
  imports: [RouterModule, CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './travel-report.html',
  styleUrl: './travel-report.css'
})
export class TravelReport {
  // Pagination variables
  currentPage: number = 1;
  recordsPerPage: number = 15;

  totalRecords: number = 0;
  totalPages: number = 1;
  //excel download
  totalrowExcel: any = 10000;
  listResultExcel: any;
  listResult: any;
  listResultLength: any;
  //
  loading = false;
  sourceResult: any;
  divisionResult: any;
  DivisionValue: any = 0;
  showEmpTracking: FormGroup;
  sourceResultLength: any;
  DateValue: any;
  employeeResult: any;
  ResourceUIDValue: any = 0;
  resourceLoginID: string | null;
  getTravelRepResult: any;
  getTravelRepResultLength: any;
  today = new Date();
  menuSummary: any;
  menuSummaryAdd: any;
  menuSummaryDelete: any;
  menuSummaryEdit: any;
  menuSummaryEnable: any;
  menuSummaryVisible: any;
  menuSummaryDownload: any;

  constructor(private fb: FormBuilder, private api: Server, private sharedService: SharedService, private cdr: ChangeDetectorRef) {


    const today = new Date().toISOString().split('T')[0];
    // Calculate date - 7 days
    const pastDate = new Date();
    pastDate.setDate(new Date().getDate() - 7);
    const sevenDaysAgo = pastDate.toISOString().split('T')[0];
    this.resourceLoginID = localStorage.getItem("ResourceUID");
    this.showEmpTracking = this.fb.group({
      DivisionUID: [0],
      VisitDate: [today],
      ResourceUID: [0],
      VisitDate_From: [sevenDaysAgo],
      VisitDate_To: [today],
    });


    this.api.getDivisionLookup().subscribe({
      next: (res) => {
        // console.log('Contact from API:', res);
        this.divisionResult = res.ResponseList;
      }
    });
    this.api.getResourceLookup().subscribe({
      next: (res) => {
        // console.log('Contact from API:', res);
        this.employeeResult = res.ResponseList;
      }
    });
    this.getTravelReportDetails();

  }

  onDivisionChange(eve: any) {
    this.loading = true;
    // console.log('division,value', eve.target.value);
    this.DivisionValue = eve.target.value;

    this.getTravelReportDetails();
    // this.cdr.detectChanges();


  }
  ngOnInit() {
    // Additional initialization if needed
    this.sharedService.menuSummary$.subscribe(data => {

      if (data && data.length > 2) {   // ✅ check that data exists and has at least 3 items
        this.menuSummary = data[4].SubMenuList;
        if (this.menuSummary[3]) {
          this.menuSummaryAdd = this.menuSummary[3].IsAdd;
          this.menuSummaryDelete = this.menuSummary[3].IsDelete;
          this.menuSummaryEdit = this.menuSummary[3].IsEdit;
          this.menuSummaryEnable = this.menuSummary[3].IsEnable;
          this.menuSummaryVisible = this.menuSummary[3].IsVisible;
          this.menuSummaryDownload = this.menuSummary[3].IsDownload;

        }

      } else {
        // console.warn('menuSummary data not available or insufficient length', data);
      }

    });
  }


  onResourceChange(value: any) {
    this.loading = true;
    // console.log('Resource,value', value);
    this.ResourceUIDValue = value.ResourceUID;

    this.getTravelReportDetails();
    // this.cdr.detectChanges();


  }
  onClearResourceChange() {
    this.ResourceUIDValue = 0;
    this.getTravelReportDetails();

  }

  getTravelReportDetails() {
    this.loading = true;
    const today = new Date().toISOString().split('T')[0];
    const From_visitDate = this.showEmpTracking.value.VisitDate_From;
    const To_visitDate = this.showEmpTracking.value.VisitDate_To;
    //  divisionUID, visitedByUID,visitDate_From,visitDate_To,resourceUID,startingRecord,noofRecords
    this.api.getTravelLogDetails(this.DivisionValue, this.ResourceUIDValue, From_visitDate, To_visitDate, this.resourceLoginID, this.currentPage, this.recordsPerPage).subscribe({
      next: (res) => {



        if (res.ResponseList && res.ResponseList.length > 0) {
          this.listResult = res.ResponseList;
          this.listResultLength = res.ResponseList.length;
          this.totalRecords = res.ResponseList[0].TotalNoofRecords || this.getTravelRepResult.length;;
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

  onPreviousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.getTravelReportDetails();
    }
  }

  onNextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.getTravelReportDetails();
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.getTravelReportDetails();
    }
  }
  // New methods for First and Last page navigation
  onFirstPage() {
    if (this.currentPage !== 1) {
      this.currentPage = 1;
      this.getTravelReportDetails();
    }
  }

  onLastPage() {
    if (this.currentPage !== this.totalPages) {
      this.currentPage = this.totalPages;
      this.getTravelReportDetails();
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
    this.loading = true;
    const today = new Date().toISOString().split('T')[0];
    const From_visitDate = this.showEmpTracking.value.VisitDate_From;
    const To_visitDate = this.showEmpTracking.value.VisitDate_To;
    //  divisionUID, visitedByUID,visitDate_From,visitDate_To,resourceUID,startingRecord,noofRecords
    this.api.getTravelLogDetails(this.DivisionValue, this.ResourceUIDValue, From_visitDate, To_visitDate, this.resourceLoginID, 1, this.totalrowExcel).subscribe({
      next: (res) => {



        if (res.ResponseList && res.ResponseList.length > 0) {
          this.listResultExcel = res.ResponseList;
          // console.log(" this.listResultExcel ", this.listResultExcel);
          this.listResultLength = res.ResponseList.length;
          this.totalRecords = res.ResponseList[0].TotalNoofRecords || this.listResultLength.length;;
          this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
          if (this.currentPage > this.totalPages) {
            this.currentPage = this.totalPages; // Reset if page exceeds total
          }
          this.loading = false;
          const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.listResultExcel);
          const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
          const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
          this.saveAsExcelFile(excelBuffer, 'TravelReport_list');



        } else {
          this.listResultExcel = [];
          this.listResultLength = 0;
          this.totalRecords = 0;
          this.totalPages = 0;
          this.currentPage = 1; // Reset to first page if no results
          this.loading = false;
        }
      }
    });

  }

  saveAsExcelFile(buffer: any, fileName: string) {
    const data: Blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + '.xlsx');
  }


}
