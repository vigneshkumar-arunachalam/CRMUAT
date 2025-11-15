import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
export interface CardData {
  title: string;
  amount: string;
  icon: string;
  trend?: 'up' | 'down';
  trendValue?: string;
  bgClass: string;
  blobColor?: string;
}
@Component({
  selector: 'app-bootstrap-card',
  imports: [CommonModule],
  templateUrl: './bootstrap-card.html',
  styleUrl: './bootstrap-card.css'
})
export class BootstrapCard {
  @Input() data!: CardData;
  @Input() amount!: number;
  @Input() label!: string;
  @Input() showTrend!: boolean;

}
