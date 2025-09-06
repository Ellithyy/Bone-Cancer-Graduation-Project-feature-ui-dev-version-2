import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatCardComponent } from './../shared/stat-card/stat-card.component';

@Component({
  selector: 'app-patient-overview',
  imports : [CommonModule, StatCardComponent],
  templateUrl: './patient-overview.component.html',
  styleUrls: ['./patient-overview.component.scss'],
})
export class PatientOverviewComponent {}
