// patient-history.component.ts
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Firestore, collection, query, where, orderBy, onSnapshot, doc, setDoc, Timestamp, getDoc, getDocs } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { ToastrService } from 'ngx-toastr';
import { Doctor } from '../diagnosis';


interface Diagnosis {
  id: string;
  date: Date;
  result: {
    cancerType: string;
    confidence: number;
    cancerLocation: string;
    cancerStage?: string;
  };
  status: string;
  reviewedBy?: string;
  patientName?: string;
  age?: number;
  imageUrl?: string;
  doctorNotes?: string;
  userId: string;
}

@Component({
  selector: 'app-patient-history',
  standalone: true,
  templateUrl: './patient-history.component.html',
  styleUrls: ['./patient-history.component.scss'],
  imports: [CommonModule, FormsModule]
})
export class PatientHistoryComponent implements OnInit, OnDestroy {
getStatusClass(status: string): string {
  return this.getStatusBadgeClass(status);
}
isSending: any;
navigateToDashboard(): void {
  this.router.navigate(['/dashboard']).catch(err => {
    this.toastr.error('Failed to navigate to dashboard');
    console.error('Navigation error:', err);
  });
}
  historyData: Diagnosis[] = [];
  isLoading = true;
  private historySubscription: any;
  
  // doctors: any[] = [];
  showModal = false;
  selectedDoctor: any = null;
  selectedDiagnosis: Diagnosis | null = null;
  doctors: Doctor[] = [];

  constructor(
    private router: Router,
    private firestore: Firestore,
    private auth: Auth,
    private toastr: ToastrService
  ) {}

//   ngOnInit() {
//   this.loadDoctors(); // Load doctors first
//   this.loadDiagnosisHistory();
// }

ngOnInit(): void {
  this.loadDoctors();
  this.loadDiagnosisHistory();
}
goToDoctorPage(diagnosis: Diagnosis) {
  this.router.navigate(['/connect-with-doctor'], {
    state: { diagnosisData: diagnosis }
  }).catch(err => {
    this.toastr.error('Failed to navigate to doctor page');
    console.error('Navigation error:', err);
  });
}


async loadDoctors() {
 
  const doctorsRef = collection(this.firestore, 'users'); // أو 'doctors' حسب قاعدة البيانات
  const q = query(doctorsRef, where('role', '==', 'doctor'));

  const querySnapshot = await getDocs(q);
  this.doctors = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Doctor));

  console.log("Available doctors:", this.doctors);
}

  // patient-history.component.ts
// async loadDoctors() {
//   try {
//     const q = query(
//       collection(this.firestore, 'users'), 
//       where('role', '==', 'doctor')
//     );
//     const querySnapshot = await getDocs(q);
//     this.doctors = querySnapshot.docs.map(doc => ({
//       id: doc.id,
//       ...doc.data()
//     }));
//     console.log('Doctors loaded:', this.doctors); // Debug log
//   } catch (error) {
//     console.error('Error loading doctors:', error);
//     this.toastr.error('Failed to load doctors');
//   }
// }

  // async loadDoctors() {
  //   try {
  //     const q = query(collection(this.firestore, 'users'), where('role', '==', 'doctor'));
  //     onSnapshot(q, (snapshot) => {
  //       this.doctors = snapshot.docs.map(doc => ({
  //         id: doc.id,
  //         ...doc.data()
  //       }));
  //     });
  //   } catch (error) {
  //     this.toastr.error('Failed to load doctors');
  //     console.error('Error loading doctors:', error);
  //   }
  // }

  loadDiagnosisHistory() {
    const user = this.auth.currentUser;
    if (!user) {
      this.toastr.error('Please login to view history');
      this.isLoading = false;
      return;
    }

    const q = query(
      collection(this.firestore, 'diagnosisHistory'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    this.historySubscription = onSnapshot(q, 
      (snapshot) => {
        this.historyData = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            date: data['date']?.toDate() || new Date(),
            result: {
              cancerType: data['result']?.cancerType || 'Unknown',
              confidence: data['result']?.confidence || 0,
              cancerLocation: data['result']?.cancerLocation || 'Not specified',
              cancerStage: data['result']?.cancerStage
            },
            status: data['status'] || 'pending',
            reviewedBy: data['reviewedBy'],
            patientName: data['patientName'],
            age: data['age'],
            imageUrl: data['imageUrl'],
            doctorNotes: data['doctorNotes'],
            userId: data['userId']
          };
        });
        this.isLoading = false;
      },
      (error) => {
        this.toastr.error('Failed to load history');
        console.error('Error loading history:', error);
        this.isLoading = false;
      }
    );
  }

 // patient-history.component.ts
viewDiagnosisReport(diagnosis: Diagnosis) {
  if (!diagnosis?.id) {
    this.toastr.error('Invalid diagnosis data');
    return;
  }

  // Store in session storage as fallback
  sessionStorage.setItem('currentDiagnosis', JSON.stringify(diagnosis));
  
  // Navigate using the full path with base href
  this.router.navigate(['/diagnosisResult', diagnosis.id], { 
    state: { diagnosisData: diagnosis }
  }).catch(err => {
    this.toastr.error('Failed to navigate to diagnosis report');
    console.error('Navigation error:', err);
  });
}

  // openSendToDoctorModal(diagnosis: Diagnosis) {
  //   if (this.doctors.length === 0) {
  //     this.toastr.warning('No doctors available');
  //     return;
  //   }
  //   this.selectedDiagnosis = diagnosis;
  //   this.showModal = true;
  // }
  openSendToDoctorModal(diagnosis: Diagnosis) {
  console.log('Opening modal for diagnosis:', diagnosis);
  console.log('Available doctors:', this.doctors);
  
  if (this.doctors.length === 0) {
    this.toastr.warning('No doctors available');
    return;
  }
  
  this.selectedDiagnosis = diagnosis;
  this.showModal = true;
  console.log('Modal visibility should be true now');
}

async sendToDoctor() {
  if (!this.selectedDoctor || !this.selectedDiagnosis) {
    this.toastr.warning('Please select a doctor');
    return;
  }

  const user = this.auth.currentUser;
  if (!user) {
    this.toastr.error('Please login to send diagnosis');
    return;
  }

  const doctorId = this.selectedDoctor.id;
  const diagnosisId = this.selectedDiagnosis.id;

  if (!doctorId || !diagnosisId) {
    this.toastr.error('Missing doctor or diagnosis ID');
    console.error('Doctor ID or Diagnosis ID is missing:', { doctorId, diagnosisId });
    return;
  }

  try {
    const diagnosisRef = doc(
      this.firestore,
      'users',
      doctorId,
      'receivedDiagnoses',
      diagnosisId
    );

    const notificationRef = doc(
      collection(this.firestore, 'notifications')
    );

    const diagnosisData = {
      ...this.selectedDiagnosis,
      status: 'pending_review',
      sentAt: Timestamp.now(),
      senderId: user.uid,
      senderName: user.displayName || 'Anonymous Patient',
      doctorId: doctorId,
      doctorName: this.selectedDoctor.name,
    };

    const notificationData = {
      type: 'new_diagnosis',
      recipientId: doctorId,
      senderId: user.uid,
      senderName: user.displayName || 'Anonymous Patient',
      diagnosisId: diagnosisId,
      message: `New diagnosis from ${user.displayName || 'a patient'} requires your review`,
      read: false,
      createdAt: Timestamp.now(),
      priority: 'high'
    };

    // ✅ Debug logs
    console.log('Saving diagnosis to path:', diagnosisRef.path);
    console.log('Diagnosis Data:', diagnosisData);
    console.log('Notification Data:', notificationData);

    // Save to Firestore
    await setDoc(diagnosisRef, diagnosisData);
    await setDoc(notificationRef, notificationData);

    // Update original diagnosis status
    const originalDiagnosisRef = doc(this.firestore, 'diagnosisHistory', diagnosisId);
    await setDoc(originalDiagnosisRef, { status: 'shared' }, { merge: true });

    this.toastr.success('Diagnosis sent to doctor successfully');
    this.showModal = false;
    this.selectedDoctor = null;
  } catch (error: any) {
    if (error.name === 'FirebaseError') {
      console.error('Firebase Error:', error.message, error.code);
      this.toastr.error(`Firebase Error: ${error.message}`);
    } else {
      console.error('Unknown Error sending to doctor:', error);
      this.toastr.error('Failed to send diagnosis');
    }
  }
}


  getStatusBadgeClass(status: string): string {
    const statusClasses: Record<string, string> = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'shared': 'bg-blue-100 text-blue-800',
      'reviewed': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800'
    };
    return statusClasses[status.toLowerCase()] || 'bg-gray-100 text-gray-800';
  }

  ngOnDestroy() {
    if (this.historySubscription) {
      this.historySubscription();
    }
  }
}