// diagnosis-result.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Firestore, doc, getDoc, setDoc, Timestamp, onSnapshot, where, collection, query } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { ToastrService } from 'ngx-toastr';
import { jsPDF } from 'jspdf';
import * as QRCode from 'qrcode';
import html2canvas from 'html2canvas';
import { getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { CommonModule, NgIf, NgFor, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Diagnosis {
  id: string;
  date: Date;
  result: {
    cancerType: string;
    confidence: number;  // Keep this for internal calculations
    cancerLocation: string;
    cancerStage?: string;
    primaryBone?: string;
    metastasis?: string;
    affectedBone?: string;
  };
  status: string;
  reviewedBy?: string;
  patientName?: string;
  age?: number;
  imageUrl?: string;
  doctorNotes?: string;
  suggestedTreatments?: string[]; 
}

@Component({
  selector: 'app-diagnosis-result',
  standalone: true,
  imports: [CommonModule, NgIf, NgFor, DecimalPipe, FormsModule],
  templateUrl: './diagnosisResult.component.html',
  styleUrls: ['./diagnosisResult.component.scss']
})
export class DiagnosisResultComponent implements OnInit {
  hoverColor: string = '#6875e7'; 

  diagnosis: Diagnosis | null = null;
  isLoading = true;
  isSending = false;
  doctors: any[] = [];
  showDoctorModal = false;
  selectedDoctor: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private firestore: Firestore,
    private auth: Auth,
    private toastr: ToastrService
  ) {}

  async ngOnInit() {
    
    // First try to get from navigation state
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state?.['diagnosisData']) {
      this.diagnosis = navigation.extras.state['diagnosisData'];
      this.initializeDiagnosisData();
      this.isLoading = false;
      return;
    }
    
    // Then try from session storage
    const sessionData = sessionStorage.getItem('currentDiagnosis');
    if (sessionData !== null) {
      try {
        this.diagnosis = JSON.parse(sessionData);
        this.initializeDiagnosisData();
        this.isLoading = false;
        return;
      } catch (e) {
        console.error('Error parsing session data:', e);
      }
    }

    // Finally load from Firestore using route parameter
    const diagnosisId = this.route.snapshot.paramMap.get('id');
    if (diagnosisId !== null) {
      await this.loadDiagnosis(diagnosisId);
    } else {
      this.toastr.error('Diagnosis ID not found');
      this.router.navigate(['/patient-history']);
    }
  }

  getCancerLocation(): string {
  return this.diagnosis?.result?.cancerLocation || 'Not specified';
}
  initializeDiagnosisData() {
    if (this.diagnosis) {
      this.diagnosis.result.cancerStage = this.getCancerStage(this.diagnosis.result.confidence);
      this.diagnosis.suggestedTreatments = this.getSuggestedTreatments();
    }
  }


  get displayedLocation(): string {
    if (!this.diagnosis) return 'Location not specified';
    
    const loc = this.diagnosis.result.cancerLocation;
    return loc.charAt(0).toUpperCase() + loc.slice(1).toLowerCase();
  }
  goToConnectPage() {
    if (this.diagnosis?.id) {
      this.router.navigate(['/connect-with-doctor'], {
        queryParams: { diagnosisId: this.diagnosis.id }
      });
    }
  }

  async loadDoctors() {
    try {
      const q = query(collection(this.firestore, 'users'), where('role', '==', 'doctor'));
      onSnapshot(q, (snapshot: { docs: any[]; }) => {
        this.doctors = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      });
    } catch (error) {
      this.toastr.error('Failed to load doctors');
      console.error('Error loading doctors:', error);
    }
  }

  async loadDiagnosis(id: string) {
    try {
      const docRef = doc(this.firestore, 'diagnosisHistory', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        this.diagnosis = {
          id: docSnap.id,
          date: data['date']?.toDate() || new Date(),
          result: {
            cancerType: data['result']?.cancerType || 'Unknown',
            confidence: data['result']?.confidence || 0,
            cancerLocation: data['result']?.cancerLocation || 'Not specified',
            cancerStage: data['result']?.cancerStage,
            primaryBone: data['result']?.primaryBone,
            metastasis: data['result']?.metastasis,
            affectedBone: data['result']?.affectedBone
          },
          status: data['status'] || 'pending',
          reviewedBy: data['reviewedBy'],
          patientName: data['patientName'],
          age: data['age'],
          imageUrl: data['imageUrl'],
          doctorNotes: data['doctorNotes'],
        };
        this.initializeDiagnosisData();
      } else {
        this.toastr.error('Diagnosis not found');
        this.router.navigate(['/patient-history']);
      }
    } catch (error) {
      this.toastr.error('Failed to load diagnosis');
      console.error('Error loading diagnosis:', error);
      this.router.navigate(['/patient-history']);
    } finally {
      this.isLoading = false;
    }
  }

  async shareWithDoctor() {
    if (!this.selectedDoctor || !this.diagnosis) {
      this.toastr.warning('Please select a doctor');
      return;
    }

    this.isSending = true;
    const user = this.auth.currentUser;

    try {
      // Save to doctor's received diagnoses
      const diagnosisRef = doc(
        this.firestore,
        'users',
        this.selectedDoctor.id,
        'receivedDiagnoses',
        this.diagnosis.id
      );

      await setDoc(diagnosisRef, {
        id: this.diagnosis.id,
        date: this.diagnosis.date,
        result: {
          cancerType: this.diagnosis.result.cancerType,
          confidence: this.diagnosis.result.confidence,
          cancerLocation: this.diagnosis.result.cancerLocation,
          cancerStage: this.diagnosis.result.cancerStage || null,
          primaryBone: this.diagnosis.result.primaryBone || null,
          metastasis: this.diagnosis.result.metastasis || null,
          affectedBone: this.diagnosis.result.affectedBone || null
        },
        status: 'pending_review',
        reviewedBy: this.diagnosis.reviewedBy || null,
        patientName: this.diagnosis.patientName || null,
        age: this.diagnosis.age || null,
        imageUrl: this.diagnosis.imageUrl || null,
        doctorNotes: this.diagnosis.doctorNotes || null,
        sentAt: Timestamp.now(),
        senderId: user?.uid,
        senderName: user?.displayName || 'Anonymous Patient',
        suggestedTreatments: this.getSuggestedTreatments()
      });

      // Create notification
      const notificationRef = doc(collection(this.firestore, 'notifications'));
      await setDoc(notificationRef, {
        type: 'new_diagnosis',
        recipientId: this.selectedDoctor.id,
        senderId: user?.uid,
        diagnosisId: this.diagnosis.id,
        message: `New diagnosis from ${user?.displayName || 'a patient'} requires your review`,
        read: false,
        createdAt: Timestamp.now()
      });

      // Update original diagnosis status
      const originalRef = doc(this.firestore, 'diagnosisHistory', this.diagnosis.id);
      await setDoc(originalRef, { status: 'shared' }, { merge: true });

      this.toastr.success('Diagnosis shared with doctor successfully');
      this.showDoctorModal = false;
      this.selectedDoctor = null;
    } catch (error) {
      this.toastr.error('Failed to share diagnosis');
      console.error('Error sharing diagnosis:', error);
    } finally {
      this.isSending = false;
    }
  }

  async downloadReport() {
    if (!this.diagnosis) return;

    try {
      const reportElement = document.getElementById('report-content');
      if (!reportElement) {
        this.toastr.error('Report content not found');
        return;
      }
      
      // Add loading state
      this.isLoading = true;
      
      const canvas = await html2canvas(reportElement, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true
      });
      
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`diagnosis-report-${this.diagnosis.id}.pdf`);
      this.toastr.success('Report downloaded successfully');
    } catch (error) {
      this.toastr.error('Failed to generate report');
      console.error('Error generating PDF:', error);
    } finally {
      this.isLoading = false;
    }
  }

  navigateBack() {
    this.router.navigate(['/patient-history']);
  }

  goToScanView(): void {
    if (this.diagnosis?.id) {
      this.router.navigate(['/scan-view', this.diagnosis.id]);
    } else {
      this.toastr.warning('Diagnosis ID is missing.');
    }
  }

  getCancerStage(confidence: number): string {
    if (confidence >= 0.75) return 'Critical';
    else if (confidence >= 0.6) return 'Advanced';
    else return 'Early';
  }

 getSuggestedTreatments(): string[] {
  if (!this.diagnosis) {
    console.warn('No diagnosis found');
    return [];
  }

  const treatments: string[] = [];
  const result = this.diagnosis.result;
  const age = this.diagnosis.age || 0;
  const stage = this.getCancerStage(result.confidence);

  
  if (age >= 55) {
    treatments.push('radiotherapy + surgery (age ≥ 55 protocol)');
  } else {
    switch (stage.toLowerCase()) {
      case 'early':
        treatments.push('surgery');
        treatments.push('radiotherapy');
        break;
      case 'advanced':
        treatments.push('chemotherapy');
        treatments.push('surgery');
        break;
      case 'critical':
        treatments.push('Radiotherapy ');
        treatments.push('surgery ');
        treatments.push('chemotherapy');
        
      
    }
  }
  return treatments;
}
}