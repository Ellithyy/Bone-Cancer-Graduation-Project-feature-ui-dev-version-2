import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { OnInit } from '@angular/core';

@Component({
  selector: 'app-doctor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './doctor.component.html',
  styleUrls: ['./doctor.component.scss']
})
export class DoctorComponent implements OnInit {
  // Add this property to the PatientsComponent class
  user: { name: string } | null = null;
  userName: string = ''; // Replace 'Default User' with an appropriate default value or logic

  constructor(private router: Router) {
    
  }

  ngOnInit(): void {
    this.userName = this.user?.name || 'User';
  }

  navigate(path: string): void {
    this.router.navigateByUrl('/' + path);
  }
  features = [
    {
      title: 'Upload Scan',
      description: 'Access and review your medical scans.',
      buttonText: 'Scan Now',
      path: 'doctoruploadscan',
      icon: '<i class="fas fa-upload"></i>',
      iconColor: '#6875E7'
    },
    {
      title: 'History',
      description: 'Check your medical history and past diagnoses.',
      buttonText: 'View History',
      path: 'patienthistory',
      icon: '<i class="fas fa-history"></i>',
      iconColor: '#10B981'  // green
    },
    {
      title: 'Received Diagnoses',
      description: 'Review AI-generated diagnoses and approve or edit them before finalizing reports for patients.',
      buttonText: 'Review Now',
      path: 'recieveddiagnosisdoctor',
      icon: '<i class="fas fa-notes-medical"></i>',  // أو fa-user-md لو تحب
      iconColor: '#F59E0B' // amber
    },
    
    {
      title: 'Patient Chat',
      description: 'Start a conversation with your patient to discuss diagnosis or next steps.',
      buttonText: 'Open Chat',
      path: 'chat',
      icon: '<i class="fas fa-comments"></i>',
      iconColor: '#EF4444'  // red
    },
  ];
  currentYear: number = new Date().getFullYear();
}