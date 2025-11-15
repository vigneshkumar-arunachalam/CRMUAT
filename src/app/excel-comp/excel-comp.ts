import { Component } from '@angular/core';
import { CommonModule,  NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';


@Component({
  selector: 'app-excel-comp',
  imports: [CommonModule,  NgFor, NgIf,FormsModule],
    standalone: true,
  templateUrl: './excel-comp.html',
  styleUrl: './excel-comp.css'
})
export class ExcelComp {
  importedData: any[] = [];   // Holds Excel data
  headers: string[] = [];     // Column headers
  newColumnName: string = ''; // For adding new column

  // Handle File Upload
  onFileChange(event: any): void {
    const target: DataTransfer = <DataTransfer>(event.target);

    if (target.files.length !== 1) {
      alert('Please upload a single file');
      return;
    }

    const file = target.files[0];
    const reader: FileReader = new FileReader();

    reader.onload = (e: any) => {
      const binaryStr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(binaryStr, { type: 'binary' });

      const wsName: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsName];

      this.importedData = XLSX.utils.sheet_to_json(ws);
      this.headers = this.importedData.length > 0 ? Object.keys(this.importedData[0]) : [];
    };

    reader.readAsBinaryString(file);
  }

  // Add a new empty row
  addRow(): void {
    const newRow: any = {};
    this.headers.forEach(h => (newRow[h] = ''));
    this.importedData.push(newRow);
  }

  // Delete a row by index
  deleteRow(index: number): void {
    this.importedData.splice(index, 1);
  }

  // Add a new column
  addColumn(): void {
    if (!this.newColumnName.trim()) {
      alert('Please enter a column name');
      return;
    }
    if (this.headers.includes(this.newColumnName)) {
      alert('Column already exists');
      return;
    }

    this.headers.push(this.newColumnName);
    this.importedData.forEach(row => (row[this.newColumnName] = ''));
    this.newColumnName = '';
  }

  // Delete a column
  deleteColumn(col: string): void {
    this.headers = this.headers.filter(h => h !== col);
    this.importedData.forEach(row => delete row[col]);
  }

  // Export JSON back to Excel
  exportToExcel(): void {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.importedData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const file: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

    saveAs(file, 'updated-data.xlsx');
  }
}