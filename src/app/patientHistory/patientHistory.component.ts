import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgZone } from '@angular/core';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { doc, setDoc, Timestamp , getDoc } from 'firebase/firestore';
import { db } from '../firebase';

@Component({
  selector: 'app-patient-history',
  templateUrl: './patientHistory.component.html',
  styleUrls: ['./patientHistory.component.scss'],
  imports: [CommonModule, FormsModule]
})
export class PatientHistoryComponent {
  historyData: any[] = [];
  diagnoses: any[] = [];

  
  doctors = [
    { id: 1, name: 'Dr. Emily Carter', email: 'emily.carter@example.com' },
    { id: 2, name: 'Dr. John Smith', email: 'john.smith@example.com' },
    { id: 3, name: 'Dr. Sarah Johnson', email: 'sarah.johnson@example.com' }
  ];
  ngOnInit() {
    const uid = localStorage.getItem('uid');
    if (!uid) {
      console.error('⚠️ User ID not found in localStorage.');
      return;
    }

    const q = query(
      collection(db, 'diagnosisHistory'),
      where('userId', '==', uid),
      orderBy('date', 'desc')
    );

    // ✅ استماع مباشر لأي تحديث
    onSnapshot(q, (snapshot) => {
      this.historyData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      this.diagnoses = this.historyData; // لو كنت بتستخدمها في أماكن تانية
      console.log('📡 Diagnosis history updated:', this.historyData);
    });
  }

  showModal = false;
  selectedDoctor: any = null;
  selectedDiagnosis: any = null;

  constructor(private router: Router , private ngZone: NgZone) {
    this.diagnoses = this.historyData; // Initialize diagnoses after historyData is defined
  }

  // existing properties and methods...

handleViewDetails(diagnosis: any) {
  console.trace('🧭 handleViewDetails triggered by click');
  console.log('handleViewDetails called with diagnosis id:', diagnosis?.id);
  if (!diagnosis?.id) {
    console.error('❌ Diagnosis ID is missing.');
    return;
  }

  console.log('Navigating to diagnosisResult with ID:', diagnosis.id);
  this.router.navigate(['/diagnosisResult'], { queryParams: { id: diagnosis.id } });   

}


  openDoctorModal(diagnosis: any) {
    this.selectedDiagnosis = diagnosis;
    this.showModal = true;
  }

  sendToDoctor() {
  const uid = localStorage.getItem('uid');
  if (!uid) return;

  const doctorId = this.selectedDoctor?.id;
  const diagnosisId = this.selectedDiagnosis?.id;

  const doctorRef = doc(db, 'users', doctorId, 'received_diagnoses', diagnosisId);
  const notificationRef = doc(db, 'users', doctorId, 'notifications', `notif_${Date.now()}`);

  const payload = {
    ...this.selectedDiagnosis,
    status: 'pending',
    source: 'patient',
    sentAt: Timestamp.now(),
    doctorId,
    diagnosisId
  };

  this.ngZone.run(async () => {
    try {
      await setDoc(doctorRef, payload);
      await setDoc(notificationRef, {
        title: 'New Diagnose',
        body: 'New Patient Sent Diagnose Need To Review.',
        timestamp: Timestamp.now()
      });
      console.log('✅ Diagnosis and notification sent.');
    } catch (err) {
      console.error('❌ Firebase error:', err);
    }
  });
}


 

  getStatusBadgeClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'reviewed':
        return 'badge badge-primary'; // تقدر تخصص الكلاس حسب ستايلك
      case 'pending review':
        return 'badge badge-secondary';
      default:
        return 'badge badge-outline';
    }
  }

  // Removed duplicate handleViewDetails method

  navigateToDashboard() {
    this.router.navigate(['/PatientDashboard']);
  }
}