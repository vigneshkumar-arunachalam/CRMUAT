import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Sidebar } from './sidebar/sidebar';
import { Topbar } from './topbar/topbar';

import { NgSelectModule } from '@ng-select/ng-select';


import { Router, NavigationEnd } from '@angular/router';
import { NgIf } from '@angular/common';   // 👈 Import NgIf
import { HttpClientModule } from '@angular/common/http';
import { NgxEchartsModule } from 'ngx-echarts';
import { IndianCurrencyPipe } from './indian-currency-pipe';


import {NgxPrintModule} from 'ngx-print';

@Component({
  selector: 'app-root',
   standalone: true,
  imports: [RouterOutlet,Sidebar,Topbar,NgSelectModule,NgIf,HttpClientModule,NgxPrintModule,NgxEchartsModule,IndianCurrencyPipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('CRMDemo');
  isCollapsed = false;
  showLayout = true;

  constructor(private router: Router) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        // Hide layout for /login route
        this.showLayout = event.urlAfterRedirects.includes('/login');
      }
    });
  }

  toggleSidebar(collapsed: boolean) {
    this.isCollapsed = collapsed;
   // console.log('App toggleSidebar, isCollapsed:', this.isCollapsed); // Debug log
  }
}
