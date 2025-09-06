import { Component, Input, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [style.height.px]="height">
      <h3>{{ type | titlecase }} Chart</h3>
      <ul>
        <li *ngFor="let data of dummyData; let i = index" [style.color]="getBarColor(i)">
          {{ dummyLabels[i] }}: {{ data }}
        </li>
      </ul>
    </div>
  `
})
export class ChartComponent implements OnInit {
  @Input() type: 'bar' | 'line' | 'pie' = 'bar';
  @Input() height: number = 200;
  
  // Dummy data for demonstration
  dummyData = [65, 45, 80, 35, 60];
  dummyLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
  
  constructor() {}
  
  ngOnInit(): void {
    // In a real app, we would initialize chart libraries here
  }
  
  getBarColor(index: number): string {
    const colors = [
      'var(--color-primary)',
      'var(--color-secondary)',
      'var(--color-success)',
      'var(--color-warning)',
      'var(--color-danger)'
    ];
    return colors[index % colors.length];
  }
}