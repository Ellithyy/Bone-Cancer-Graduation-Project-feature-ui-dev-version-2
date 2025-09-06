import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminUserService } from '../admin-user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dasboard-admin.component.html',
  styleUrls: ['./dasboard-admin.component.scss']
})
export class DashboardAdminComponent implements OnInit {
  stats = {
    patients: 0,
    doctors: 0,
    totalUsers: 0,
    diagnoses: 0,
    reports: 0
  };

  userDistribution = {
    doctors: {
      count: 0,
      percentage: 0
    },
    patients: {
      count: 0,
      percentage: 0
    }
  };

  malignantCount: number = 0;
  benignCount: number = 0;
  malignantPercentage: number = 0;
  benignPercentage: number = 0;

  recentActivities = [
    {
      iconBgClass: 'bg-blue-100',
      iconClass: 'fas fa-user-plus text-blue-600',
      title: 'New doctor registered',
      description: 'Dr. Sarah Johnson joined the platform',
      time: '2 hours ago'
    },
    {
      iconBgClass: 'bg-green-100',
      iconClass: 'fas fa-stethoscope text-green-600',
      title: 'New diagnosis completed',
      description: 'Patient: James Wilson, Diagnosis: Benign',
      time: '5 hours ago'
    },
    {
      iconBgClass: 'bg-yellow-100',
      iconClass: 'fas fa-exclamation-triangle text-yellow-600',
      title: 'New complaint received',
      description: 'User reported issue with appointment scheduling',
      time: 'Yesterday'
    }
  ];

  constructor(private router: Router, private adminUserService: AdminUserService) {}

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  async loadDashboardStats() {
    const [patientCount, doctorCount, totalUsers, diagnoses, reports] = await Promise.all([
      this.adminUserService.getUserCountByType('patient'),
      this.adminUserService.getUserCountByType('doctor'),
      this.adminUserService.getTotalUserCount(),
      this.adminUserService.getDiagnosisCount(),
      this.adminUserService.getReportsCount()
    ]);

    this.stats = {
      patients: patientCount,
      doctors: doctorCount,
      totalUsers: totalUsers,
      diagnoses: diagnoses,
      reports: reports
    };

    const doctorPercentage = totalUsers ? (doctorCount / totalUsers) * 100 : 0;
    const patientPercentage = totalUsers ? (patientCount / totalUsers) * 100 : 0;

    this.userDistribution = {
      doctors: {
        count: doctorCount,
        percentage: parseFloat(doctorPercentage.toFixed(1))
      },
      patients: {
        count: patientCount,
        percentage: parseFloat(patientPercentage.toFixed(1))
      }
    };

    await this.loadDiagnosisTypes();
  }

  async loadDiagnosisTypes() {
    const diagnosesSnapshot = await this.adminUserService.getDiagnoses();
    const diagnoses = diagnosesSnapshot.map((d: any) => d.condition?.toLowerCase());
    this.malignantCount = diagnoses.filter(cond => cond === 'malignant').length;
    this.benignCount = diagnoses.filter(cond => cond === 'benign').length;

    const total = this.malignantCount + this.benignCount;
    this.malignantPercentage = total ? parseFloat(((this.malignantCount / total) * 100).toFixed(1)) : 0;
    this.benignPercentage = total ? parseFloat(((this.benignCount / total) * 100).toFixed(1)) : 0;
  }

  toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.overlay');
    sidebar?.classList.toggle('active');
    overlay?.classList.toggle('active');
  }

  navigateToDashboard() {
    this.router.navigate(['dashboard-admin']);
  }

  navigateToSystemSettings() {
    this.router.navigate(['system-settings']);
  }

  navigateToCreateAdmin() {
    this.router.navigate(['create-admin']);
  }

  navigateToDiagnoses() {
    this.router.navigate(['diagnoses']);
  }

  navigateToManage() {
    this.router.navigate(['manage-user']);
  }

  navigateToComplaints() {
    alert('Complaints page is not yet implemented.');
  }

  navigateToLogout() {
    this.router.navigate(['logout']);
  }
}