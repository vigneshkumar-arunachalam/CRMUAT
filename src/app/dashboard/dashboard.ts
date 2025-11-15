import { Component, OnInit } from '@angular/core';
import { BootstrapCard, CardData } from '../components/bootstrap-card/bootstrap-card';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators, FormsModule } from '@angular/forms';
import { Server } from '../app/services/server';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Modal } from 'bootstrap';
import { NgxEchartsModule } from 'ngx-echarts';
import { NgxEchartsDirective } from 'ngx-echarts';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { Charttestcomponent } from '../charttestcomponent/charttestcomponent';
import { BaseChartDirective } from 'ng2-charts';
import { IndianCurrencyPipe } from '../indian-currency-pipe';

import {
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
  GraphicComponent
} from 'echarts/components';
import { BarChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
  LineChart,
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
  CanvasRenderer,
  BarChart,
  GraphicComponent
]);
interface ApiItem {
  Name: string;
  Value: number;
}
@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, BootstrapCard, ReactiveFormsModule, NgSelectModule, NgxEchartsModule, NgxEchartsDirective, Charttestcomponent, BaseChartDirective, IndianCurrencyPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})

export class Dashboard implements OnInit {
  funnelOption: any;
  cards: CardData[] = [];
  private titleMap: { [key: string]: string } = {
    'Newdeals': 'New Deals',
    'RFQWonDeals': 'Q Won Deals',
    'RFQLostDeals': 'Q Lost Deals',
    'ProgressedDeals': 'Progressed Deal',
    'IdleDeals': 'Idle Deals',
    'VisitLogCount': 'Visit Log Count',
    'RFQWonNoBizUpdated': 'Won (No Update)',
    'WinlossCount': 'Win/Loss Updates'
  };
  cardData: { title: string; count: number; apiName: string }[] = [];
  private modalRef?: Modal;
  listDealForm: FormGroup;
  CargoTypeLookupList: any;
  getDealStagesLookupList: any;
  getDivisionLookupList: any;
  getIndustryTypeLookupList: any;
  getAccountLookupList: any;
  getSalesOwnerList: any;
  getLeadGeneratorList: any;
  DivisionValueList: any = 0;
  getSubDivisionLookupList: any = 0;
  SubDivisionValueList: any = 0;
  LeadGeneratorValueList: any = 0;
  SalesOwnerValueList: any = 0;
  resourceID: any;
  dashboardSummary: any;
  dashboardSummary1: { Name: string; Value: number; icon: SafeHtml }[] = [];
  summary: any;
  dashboardSummaryxx: any;
  categoryValue: any = 0;
  dashboardOvervieSummary: any;
  dashboardSummaryxx8: any;
  allData: any;
  allGraphData: any;
  barOption: any;
  gradients: any;
  loading: boolean = false;
  // Pagination variables
  currentPage: number = 1;
  recordsPerPage: number = 15;

  totalRecords: number = 0;
  totalPages: number = 1;
  listResult: any;
  listResultLength: any;
  salesData: any;
  default: any = 'funnelbycount';


  stages: any;
  maxCount = 0;
  stagesFV: any;
  maxCountFV = 0;

  constructor(private http: HttpClient, private api: Server, private fb: FormBuilder, private sanitizer: DomSanitizer) {
    this.listDealForm = this.fb.group({
      DivisionUID: [0],
      SubDivisionUID: [0],
      LeadGeneratorUID: [0],
      SalesOwnerUID: [0],
    });
    this.resourceID = localStorage.getItem("ResourceUID");
    this.getDashBoardSummary();

  }

  ngOnInit() {
    this.loadData1();
    this.getLookupList();
    this.getDashBoardoverviewDetails();
    this.getDealCounSummary('funnelbycount');
    this.gradients = [
      'linear-gradient(135deg, #131864ff, #6dd5ed)',
      'linear-gradient(135deg, #045533ff, #02e002ff)',
      'linear-gradient(135deg, #42275a, #734b6d)',
      'linear-gradient(135deg, #134e5e, #71b280)',
      'linear-gradient(135deg, #4c6603ff, #ff4b2b)',
      'linear-gradient(135deg, #7b4397, #dc2430)',
      'linear-gradient(135deg, #11998e, #38ef7d)',
      'linear-gradient(135deg, #373b44, #4286f4)'
    ];


  }
  getDealCounSummary(value:any) {

    this.loading = true;
  
       this.default = value;
    console.log("this.default",this.default);
    this.api.getSalesFunnelData(this.DivisionValueList, this.SubDivisionValueList, this.LeadGeneratorValueList, this.SalesOwnerValueList, this.resourceID).subscribe({
      next: (res) => {
        this.loading = false;
        const apiData = res.ResponseList;
        this.salesData = res.ResponseList;

        this.stages = res.ResponseList;
        this.maxCount = Math.max(...this.stages.map((s: { DealsCount: any; }) => s.DealsCount));
        this.stagesFV = res.ResponseList;
        this.maxCountFV = Math.max(...this.stages.map((s: { DealValue: any; }) => s.DealValue));

      }
    });

  }
  getStageColorvvvvv(id: number): string {
    const colors: Record<number, string> = {
      1: '#06adf0',
      2: '#35a00aff',
      3: '#190158;',
      4: '#bec030ff',
      5: '#231831ff',
      6: '#e64404ff',
      7: '#e07ed8'
    };
    return colors[id] || '#ccc';
  }

  getStageColor(id: number): string {
    const map: Record<number, string> = {
      1: '#6610f2', 2: '#e64404ff', 3: '#190158',
      4: '#bec030ff', 5: '#231831ff', 6: '#065c34', 7: '#e07ed8'
    };
    return map[id] ?? '#ccc';
  }
  getPercentage(count: number): number {
    return this.maxCount ? (count / this.maxCount) * 100 : 0;
  }
   getPercentageFV(count: number): number {
    return this.maxCountFV ? (count / this.maxCountFV) * 100 : 0;
  }
  getDealCounSummary_FunnelValue(value:any) {
    console.log("coming")
    this.loading = true;
    this.default = value;
    console.log("this.default",this.default);
    this.api.getSalesFunnelData(this.DivisionValueList, this.SubDivisionValueList, this.LeadGeneratorValueList, this.SalesOwnerValueList, this.resourceID).subscribe({
      next: (res) => {
        this.loading = false;
        const apiData = res.ResponseList;

        this.stagesFV = res.ResponseList;
        this.maxCountFV = Math.max(...this.stages.map((s: { DealValue: any; }) => s.DealValue));



      }
    });

  }
  getDashBoardSummary() {
    this.api.getDashBoardOverviewSummary(this.DivisionValueList, this.SubDivisionValueList, this.LeadGeneratorValueList, this.SalesOwnerValueList, this.resourceID).subscribe({
      next: (res) => {

        this.dashboardSummary = res.ResponseList;
        //      this.dashboardSummary = this.dashboardSummary.map((item: { Icon: string; }) => ({
        //   ...item,
        //   Icon: this.sanitizer.bypassSecurityTrustHtml(item.Icon)
        // }));

        const task1 = res.ResponseList;
        console.log("task1", task1);

        const task2 = [
          { title1: 'New Deals', iconvv: "<i class='bx bxs-purchase-tag-alt'></i>", gradient: 'linear-gradient(135deg, #16a085, #1abc9c)' },
          { title1: 'RFQ Won Deals', iconvv: "<i class='bx bxs-trophy'></i>", gradient: 'linear-gradient(135deg, #22c55e, #86efac)' },
          { title1: 'RFQ Lost Deals', iconvv: "<i class='bx bxs-x-circle'></i>", gradient: 'linear-gradient(135deg, #ef4444, #f87171)' },
          { title1: 'Progressed Deals', iconvv: "<i class='bx bxs-right-arrow-circle'></i>", gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)' },
          { title1: 'Idle Deals', iconvv: "<i class='bx bxs-hourglass'></i>", gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },

          { title1: 'Visit Log Count', iconvv: "<i class='bx bxs-map-pin'></i>", gradient: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
          { title1: 'RFQ Won No Biz Updated', iconvv: "<i class='bx bxs-edit'></i>", gradient: 'linear-gradient(135deg, #ec4899, #f472b6)' },
          { title1: 'Win/Loss Count', iconvv: "<i class='bx bxs-bar-chart-alt-2'></i>", gradient: 'linear-gradient(135deg, #06b6d4, #67e8f9)' }



        ];
        console.log("task2", task2);
        const task3 = task1.map((item: any, index: any) => ({ ...item, ...task2[index] }));

        console.log("task3", task3);




        this.dashboardSummaryxx = [
          { title: 'New Deals', icon: "<i class='bx bxs-purchase-tag-alt'></i>", count: 12, gradient: 'linear-gradient(135deg, #16a085, #1abc9c)' },
          { title: 'RFQ Won Deals', icon: "<i class='bx bxs-trophy'></i>", count: 8, gradient: 'linear-gradient(135deg, #22c55e, #86efac)' },
          { title: 'RFQ Lost Deals', icon: "<i class='bx bxs-x-circle'></i>", count: 3, gradient: 'linear-gradient(135deg, #ef4444, #f87171)' },
          { title: 'Progressed Deals', icon: "<i class='bx bxs-right-arrow-circle'></i>", count: 9, gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)' },
          { title: 'Idle Deals', icon: "<i class='bx bxs-hourglass'></i>", count: 4, gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },

          { title: 'Visit Log Count', icon: "<i class='bx bxs-map-pin'></i>", count: 10, gradient: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
          { title: 'RFQ Won No Biz Updated', icon: "<i class='bx bxs-edit'></i>", count: 2, gradient: 'linear-gradient(135deg, #ec4899, #f472b6)' },
          { title: 'Win/Loss Count', icon: "<i class='bx bxs-bar-chart-alt-2'></i>", count: 6, gradient: 'linear-gradient(135deg, #06b6d4, #67e8f9)' }
        ];

        this.dashboardSummaryxx8 = task3;


      }
    });


  }
  // private formatTitle(key: string): string {
  //   return key
  //     .replace(/([A-Z])/g, ' $1')
  //     .replace(/^./, str => str.toUpperCase())
  //     .trim();
  // }
  al(card: any) {
    // alert("hhh");
    // console.log("value---v", card);
    // console.log("value", card.CardID);
    this.categoryValue = card.CardID;
    if (this.categoryValue == 4) {
      this.listResult = [];
      this.dashboardOvervieSummary = [];
      this.listResultLength = 0;
      this.totalRecords = 0;
      this.totalPages = 0;
      this.currentPage = 1;

    }
    // console.log("this.categoryValue", this.categoryValue);
    this.getDashBoardoverviewDetails();
    if (this.listResultLength > 0) {
      this.openProgrammatically();
    }


  }
  getDashBoardoverviewDetails() {
    this.api.getDashBoardOverviewDetails(this.DivisionValueList, this.SubDivisionValueList, this.LeadGeneratorValueList, this.SalesOwnerValueList, this.resourceID, this.categoryValue, this.currentPage,
      this.recordsPerPage).subscribe({
        next: (res) => {


          this.summary = res.ResponseList[0];
          console.log("this.dashboardOvervieSummary", this.dashboardOvervieSummary);
          this.listResult = [];
          this.dashboardOvervieSummary = [];

          if (res.ResponseList && res.ResponseList.length > 0) {
            this.dashboardOvervieSummary = res.ResponseList;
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


  }
  onPreviousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.getDashBoardoverviewDetails();
    }
  }

  onNextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.getDashBoardoverviewDetails();
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.getDashBoardoverviewDetails();
    }
  }
  // New methods for First and Last page navigation
  onFirstPage() {
    if (this.currentPage !== 1) {
      this.currentPage = 1;
      this.getDashBoardoverviewDetails();
    }
  }

  onLastPage() {
    if (this.currentPage !== this.totalPages) {
      this.currentPage = this.totalPages;
      this.getDashBoardoverviewDetails();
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
  closeProgrammatically() {
    this.modalRef?.hide();
  }
  openProgrammatically() {
    const el = document.getElementById('addDealModal');


    if (el) {
      this.modalRef = new Modal(el);
      this.modalRef.show();
      // console.log("1")
    }
  }
  formatTitle(name: string): string {
    const map: any = {
      'Newdeals': 'New Deals',
      'RFQWonDeals': 'RFQ Won Deals',
      'RFQLostDeals': 'RFQ Lost Deals',
      'ProgressedDeals': 'Progressed Deals',
      'IdleDeals': 'Idle Deals',
      'VisitLogCount': 'Visit Log Count',
      'RFQWonNoBizUpdated': 'RFQ Won No Biz Updated',
      'WinlossCount': 'Winloss Count'
    };
    return map[name] || name;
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
  }
  ListDivisionChange(event: any) {
    this.DivisionValueList = event.target.value;
    this.api.getSubDivisionLookup(this.DivisionValueList).subscribe({
      next: (res) => {

        this.getSubDivisionLookupList = res.ResponseList;
      }
    });
    this.getDealCounSummary(this.default);
    this.getDealCounSummary_FunnelValue(this.default);


  }
  ListSubDivisionChange(event: any) {
    this.SubDivisionValueList = event.target.value;
    this.getDealCounSummary(this.default);
    this.getDealCounSummary_FunnelValue(this.default);

  }
  ListLeadGeneratorChangeX(event: any) {
    console.log("event77", event);
    this.LeadGeneratorValueList = event.target.value;
    console.log("this.LeadGeneratorValueList77", this.LeadGeneratorValueList);

  }
  onClearLeadGenerator() {
    this.LeadGeneratorValueList = 0;

  }
  ListLeadGeneratorChange(value: any) {
    this.LeadGeneratorValueList = value.ResourceUID;
    this.getDealCounSummary(this.default);
    this.getDealCounSummary_FunnelValue(this.default);
  }
  onClearSalesOwner() {
    this.SalesOwnerValueList = 0;

  }
  ListSalesOwnerChange(value: any) {
    this.SalesOwnerValueList = value.ResourceUID;
    this.getDealCounSummary(this.default);
    this.getDealCounSummary_FunnelValue(this.default);

  }
  loadData1() {
    // Replace with your real APIthis.default
    this.http.get<any>('/api/dashboard').subscribe({
      next: (res) => this.mapApiToCards1(res),
      error: () => this.cards = this.getMockData1()
    });

    // Fallback mock data after 2s
    setTimeout(() => {
      if (this.cards.length === 0) this.cards = this.getMockData1();
    }, 2000);
  }

  mapApiToCards1(api: any) {
    this.cards = [
      { title: 'Total Earning', amount: '₹' + this.format(api.earning), icon: '💰', trend: 'up', trendValue: '12.5%', bgClass: 'bg-gradient-purple' },
      { title: 'Total Income', amount: '₹' + this.format(api.income), icon: '📈', trend: 'up', trendValue: '8.2%', bgClass: 'bg-gradient-blue' },
      { title: 'Total Profit', amount: '₹' + this.format(api.profit), icon: '💎', trend: 'down', trendValue: '3.1%', bgClass: 'bg-gradient-orange' },
      { title: 'Active Projects', amount: api.projects + '', icon: '🚀', bgClass: 'bg-gradient-green' },
      { title: 'New Clients', amount: api.clients + '', icon: '🤝', trend: 'up', trendValue: '23%', bgClass: 'bg-gradient-pink' },
      { title: 'Pending Orders', amount: api.orders + '', icon: '⏳', bgClass: 'bg-gradient-indigo' },
      { title: 'Conversion Rate', amount: api.conversion + '%', icon: '🎯', trend: 'up', trendValue: '5.4%', bgClass: 'bg-gradient-teal' },
      { title: 'Avg. Deal Size', amount: '₹' + this.format(api.dealSize), icon: '💼', bgClass: 'bg-gradient-red' }
    ];
  }

  getMockData1(): CardData[] {
    return [
      { title: 'Total Earning', amount: '₹500.00', icon: '💰', trend: 'up', trendValue: '12%', bgClass: 'bg-gradient-purple' },
      { title: 'Total Income', amount: '₹961', icon: '📊', bgClass: 'bg-gradient-blue' },
      { title: 'Total Profit', amount: '₹203k', icon: '🏆', trend: 'up', trendValue: '8%', bgClass: 'bg-gradient-orange' },
      { title: 'Active Users', amount: '1,429', icon: '👥', bgClass: 'bg-gradient-green' },
      { title: 'Sales Today', amount: '89', icon: '🛒', trend: 'up', trendValue: '15%', bgClass: 'bg-gradient-pink' },
      { title: 'Revenue', amount: '₹45.2k', icon: '💸', bgClass: 'bg-gradient-indigo' },
      { title: 'Growth', amount: '68%', icon: '📈', trend: 'up', trendValue: '22%', bgClass: 'bg-gradient-teal' },
      { title: 'Deals Won', amount: '42', icon: '✅', bgClass: 'bg-gradient-red' }
    ];
  }

  format(num: number): string {
    return num >= 1000 ? (num / 1000).toFixed(1) + 'k' : num.toString();
  }
}




