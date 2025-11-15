import { Component, ChangeDetectorRef  } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators, FormsModule } from '@angular/forms';
import { Server } from '../app/services/server';
import { NgSelectModule } from '@ng-select/ng-select';
import * as bootstrap from 'bootstrap';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

import { BehaviorSubject } from 'rxjs';

import { Directive, ElementRef, HostListener } from '@angular/core';

@Component({

  selector: 'app-testcomp',
 imports: [RouterModule, CommonModule, ReactiveFormsModule, FormsModule, NgSelectModule],
  templateUrl: './testcomp.html',
  styleUrl: './testcomp.css'
})
export class Testcomp {
   items = [
    { id: 1, label: 'One' },
    { id: 2, label: 'Two' },
    { id: 3, label: 'Three' },
    { id: 4, label: 'Four' }
  ];

  customerControl = new FormControl(null);
  typeahead = new BehaviorSubject<string>('');
    getAccountLookupList: any;
    constructor(private fb: FormBuilder, private api: Server, private el: ElementRef, private cdr: ChangeDetectorRef) {
    this.api.getAccountLookup().subscribe({
      next: (res) => {
        // console.log('getAccountLookup from API:', res);
        this.getAccountLookupList = res.ResponseList;
      }
    });
    }
   onOpen() {
    setTimeout(() => {
      const dropdown = document.querySelector('.ng-dropdown-panel') as HTMLElement | null;
      if (dropdown) {
        dropdown.setAttribute('tabindex', '0');
        dropdown.focus();
      }
    }, 0);
  }

onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const select = document.querySelector('.ng-select-container') as HTMLElement | null;
      if (select) {
        select.dispatchEvent(new Event('click'));
      }
    }
  }



}
