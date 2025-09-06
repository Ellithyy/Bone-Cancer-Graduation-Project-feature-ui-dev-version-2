import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  imports: [CommonModule],
  standalone: true,
  template: `
    <div class="stat-card">
      <div class="stat-value">{{ value }}</div>
      <div class="stat-trend" *ngIf="trend">
        Trend: {{ formatTrend(trend) }}
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      padding: 1rem;
      background-color: white;
      border-radius: 0.5rem;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      text-align: center;
    }
    .stat-value {
      font-size: 1.5rem;
      font-weight: bold;
    }
    .stat-trend {
      margin-top: 0.5rem;
      font-size: 1rem;
      color: gray;
    }
  `]
})
export class StatCardComponent {
  @Input() value!: string | number;
  @Input() trend?: { direction: string; value: number; period: string };

  formatTrend(trend: { direction: string; value: number; period: string }): string {
    return trend.direction + ' ' + trend.value + ' over ' + trend.period;
  }
}
