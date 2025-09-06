import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';


interface Alert {
  id: number;
  message: string;
  type: 'warning' | 'danger' | 'info';
  time: string;
}
@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alerts.component.html',
  styleUrls: ['./alerts.component.scss']
})
export class AlertsComponent {
  alerts: Alert[] = [
    {
      id: 1,
      message: '3 high-risk patients need immediate attention',
      type: 'danger',
      time: '15 minutes ago'
    },
    {
      id: 2,
      message: '2 new scan results available for review',
      type: 'info',
      time: '32 minutes ago'
    },
    {
      id: 3,
      message: 'Patient James Rodriguez missed a follow-up appointment',
      type: 'warning',
      time: '2 hours ago'
    }
  ];
}