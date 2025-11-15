import { Component, Input, OnInit } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

interface Stage {
  StatusID: number;
  DealStage: string;
  DealsCount: number;
  DealValue: number;
}

@Component({
   selector: 'app-charttestcomponent',

  templateUrl: './charttestcomponent.html',
  styleUrl: './charttestcomponent.css',
  standalone: true,
  imports: [BaseChartDirective]
})
export class Charttestcomponent implements OnInit {
  @Input() apiValue: Stage[][] = [];

  public funnelChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  public funnelChartOptions: ChartConfiguration<'bar'>['options'] = {};

  ngOnInit(): void {
    this.buildChart();
  }

  private buildChart(): void {
    const stages: Stage[] = this.apiValue.flat();
    stages.sort((a, b) => a.StatusID - b.StatusID);

    this.funnelChartData = {
      labels: stages.map(s => s.DealStage),
      datasets: [{
        label: 'Deal Value (₹)',
        data: stages.map(s => s.DealValue),
        backgroundColor: this.gradientColors(stages.length),
        borderRadius: 4,
      }]
    };

    this.funnelChartOptions = {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => {
              const s = stages[ctx.dataIndex];
              return `${s.DealStage}: ₹${s.DealValue.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        x: { title: { display: true, text: 'Deal Value (₹)' } },
        y: { title: { display: true, text: 'Stage' } }
      }
    };
  }

  private gradientColors(n: number): string[] {
    const colors = [];
    for (let i = 0; i < n; i++) {
      const ratio = i / (n - 1);
      const r = Math.round(100 + ratio * (0 - 100));
      const g = Math.round(180 + ratio * (80 - 180));
      const b = Math.round(255 + ratio * (180 - 255));
      colors.push(`rgb(${r},${g},${b})`);
    }
    return colors;
  }
}