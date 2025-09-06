import { Component } from '@angular/core';
import { Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-cardd',
  imports: [CommonModule],
  templateUrl: './stat-cardd.component.html',
  styleUrl: './stat-cardd.component.scss'
})
export class StatCardComponent {
  @Input() value: string = '';
  @Input() label: string = '';
  @Input() type: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' = 'primary';
  @Input() trend?: {
    direction: 'up' | 'down',
    value: number,
    period: string
  };
}