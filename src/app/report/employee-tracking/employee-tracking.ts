import { Component } from '@angular/core';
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
  selector: 'app-employee-tracking',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './employee-tracking.html',
  styleUrl: './employee-tracking.css'
})
export class EmployeeTracking {
  // Pagination variables
  currentPage: number = 1;
  recordsPerPage: number = 10;

  totalRecords: number = 0;
  totalPages: number = 1;
  listResult: any;
  listResultLength: any;
  //excel download
  totalrowExcel: any = 10000;
  listResultExcel: any;
  //
  loading = false;
  toastMessage: string = '';
  sourceResult: any;
  divisionResult: any;
  DivisionValue: any = 0;
  showEmpTracking: FormGroup;
  sourceResultLength: any;
  DateValue: any;
  employeeResult: any;
  ResourceUIDValue: any = 0;
  menuSummary: any;
  menuSummaryAdd: any;
  menuSummaryDelete: any;
  menuSummaryEdit: any;
  menuSummaryEnable: any;
  menuSummaryVisible: any;
  menuSummaryDownload: any;
  constructor(private fb: FormBuilder, private api: Server, private sharedService: SharedService) {
    const today = new Date().toISOString().split('T')[0];
    this.showEmpTracking = this.fb.group({
      DivisionUID: [0],
      VisitDate: [today],
      ResourceUID: [0],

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
    this.getDetails();

  }
  ngOnInit() {
    // Additional initialization if needed
    this.sharedService.menuSummary$.subscribe(data => {

      if (data && data.length > 2) {   // ✅ check that data exists and has at least 3 items
        this.menuSummary = data[4].SubMenuList;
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

  onDivisionChange(eve: any) {
    this.loading = true;
    console.log('division,value', eve.target.value);
    this.DivisionValue = eve.target.value;
    const today = new Date().toISOString().split('T')[0];
    this.api.getEmployeeTrackingDetails(this.DivisionValue, today, this.ResourceUIDValue, this.currentPage,
      this.recordsPerPage).subscribe({
        next: (res) => {
          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResult = res.ResponseList;
            this.listResultLength = res.ResponseList.length;
            this.loading = false;

          } else {
            this.listResult = [];
            this.listResultLength = 0;
            this.loading = false;
            this.toastMessage = '❌ Error: No Matching Records!';
            this.showToast('errorToast'); // ❌ Error toast

          }
        }
      });
    this.loading = false;


  }

  onResourceChange(value: any) {
    this.loading = true;
    console.log('Resource,value', value);
    this.ResourceUIDValue = value.ResourceUID;
    const today = new Date().toISOString().split('T')[0];
    this.api.getEmployeeTrackingDetails(this.DivisionValue, today, this.ResourceUIDValue, this.currentPage,
      this.recordsPerPage).subscribe({
        next: (res) => {
          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResult = res.ResponseList;
            this.listResultLength = res.ResponseList.length;
            this.loading = false;

          } else {
            this.listResult = [];
            this.listResultLength = 0;
            this.loading = false;
            this.toastMessage = '❌ Error: No Matching Records!';
            this.showToast('errorToast'); // ❌ Error toast

          }
        }
      });
    this.loading = false;


  }
  onClearResourceChange() {
    this.ResourceUIDValue = 0;

  }
  onDateChange(eve: any) {
    this.loading = true;
    console.log('date,value', eve.target.value);
    this.DateValue = eve.target.value;
    const today = new Date().toISOString().split('T')[0];
    this.api.getEmployeeTrackingDetails(this.DivisionValue, this.DateValue, this.ResourceUIDValue, this.currentPage,
      this.recordsPerPage).subscribe({
        next: (res) => {
          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResult = res.ResponseList;
            this.listResultLength = res.ResponseList.length;
            this.loading = false;

          } else {
            this.listResult = [];
            this.listResultLength = 0;
            this.loading = false;
            this.toastMessage = '❌ Error: No Matching Records!';
            this.showToast('errorToast'); // ❌ Error toast

          }

        }
      });
    this.loading = false;


  }
  getDetails() {
    this.loading = true;
    const today = new Date().toISOString().split('T')[0];
    this.api.getEmployeeTrackingDetails(this.DivisionValue, today, this.ResourceUIDValue, this.currentPage,
      this.recordsPerPage).subscribe({
        next: (res) => {

          if (res.ResponseList && res.ResponseList.length > 0) {
            this.loading = false;
            this.listResult = res.ResponseList;
            this.listResultLength = res.ResponseList.length;
            this.totalRecords = res.ResponseList[0].TotalNoofRecords || this.listResult.length; // Ensure TotalNoofRecords is reliable
            this.totalPages = Math.ceil(this.totalRecords / this.recordsPerPage);
            if (this.currentPage > this.totalPages) {
              this.currentPage = this.totalPages; // Reset if page exceeds total
            }
          } else {
            this.listResult = [];
            this.loading = false;
            this.toastMessage = '❌ Error: No Matching Records!';
            this.showToast('errorToast'); // ❌ Error toast
            this.listResultLength = 0;
            this.totalRecords = 0;
            this.totalPages = 0;
            this.currentPage = 1; // Reset to first page if no results
          }
        }
      });
    this.loading = false;

  }
  onPreviousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.getDetails();
    }
  }

  onNextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.getDetails();
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.getDetails();
    }
  }
  // New methods for First and Last page navigation
  onFirstPage() {
    if (this.currentPage !== 1) {
      this.currentPage = 1;
      this.getDetails();
    }
  }

  onLastPage() {
    if (this.currentPage !== this.totalPages) {
      this.currentPage = this.totalPages;
      this.getDetails();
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
    this.api.getEmployeeTrackingDetails(this.DivisionValue, today, this.ResourceUIDValue, 1,
      this.totalrowExcel).subscribe({
        next: (res) => {




          if (res.ResponseList && res.ResponseList.length > 0) {
            this.listResultExcel = res.ResponseList;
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
            this.saveAsExcelFile(excelBuffer, 'EmployeeTracking_list');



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
  showToast(toastId: string) {
    const toastEl = document.getElementById(toastId);
    if (toastEl) {
      const toast = new bootstrap.Toast(toastEl);
      toast.show();
    }
  }

}
