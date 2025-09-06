import { Component, OnInit } from '@angular/core';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AiModelComponent } from "../ai-model/ai-model.component";
import { FooterComponent } from "../footer/footer.component";
import { AlertsComponent } from '../alerts/alerts.component';
// import { AppointmentsComponent } from "../appointments/appointments.component";
import { PatientOverviewComponent } from "../patient-overview/patient-overview.component";
import { QuickactionsComponent } from "../quickactions/quickactions.component";
import { RecentdiagnosisComponent } from "../recentdiagnosis/recentdiagnosis.component";
import { RiskstatisticsComponent } from "../riskstatistics/riskstatistics.component";
import { ScanreviewComponent } from "../scanreview/scanreview.component";
import { ChartComponent } from "../chart/chart.component";
import { HeaderComponent } from "../header/header.component";
import { SidebarComponent } from "../sidebar/sidebar.component";
import { StatCardComponent } from "../stat-cardd/stat-cardd.component";

@Component({
  selector: 'app-doctor-dashboard',
  imports: [CommonModule, FormsModule, AiModelComponent, AlertsComponent, FooterComponent, PatientOverviewComponent, QuickactionsComponent, RecentdiagnosisComponent, RiskstatisticsComponent, ScanreviewComponent, ChartComponent, HeaderComponent],
  templateUrl: './doctor-dashboard.component.html',
  styleUrls: ['./doctor-dashboard.component.scss']
})
export class DoctorDashboardComponent  {
 
}