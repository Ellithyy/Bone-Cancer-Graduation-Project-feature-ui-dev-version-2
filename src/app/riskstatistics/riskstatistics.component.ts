import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-riskstatistics',
  imports: [CommonModule],
  templateUrl: './riskstatistics.component.html',
  styleUrl: './riskstatistics.component.scss'
})
export class RiskstatisticsComponent {
  ngOnInit(): void {
    // In a real app, we would initialize a proper chart library here
  }

}
