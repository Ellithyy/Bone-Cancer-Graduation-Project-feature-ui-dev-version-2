import { Component, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Firestore, collection, query, where, onSnapshot, Unsubscribe } from '@angular/fire/firestore';
import { ToastrService } from 'ngx-toastr';
import { getAuth } from 'firebase/auth';
import { CommonModule } from '@angular/common';

export interface LocalDoctor {
  id: string;
  uid: string;
  name: string;
  email: string;
  specialty: string;
  specialization: string[];
  experience: number;
  hospital: string;
  avatarUrl: string;
}

@Component({
  selector: 'app-doctor-card',
  imports :  [CommonModule],
  templateUrl: './doctor-card.component.html',
})
export class DoctorCardComponent implements OnInit, OnDestroy {
  @Input() doctorId!: string;
  @Input() name!: string;
  @Input() specialty!: string;
  @Input() imageUrl?: string;
  @Input() rating!: number;
  @Input() userType!: string;

  doctors: LocalDoctor[] = [];
  isLoading = true;
  private firestore = inject(Firestore);
  private toastr = inject(ToastrService);
  private doctorUnsubscribe: Unsubscribe | null = null;

  constructor(private router: Router) {}

  get isDoctor(): boolean {
    return this.userType === 'doctor';
  }

  ngOnInit(): void {
    this.listenToDoctors();
  }

  ngOnDestroy(): void {
    if (this.doctorUnsubscribe) this.doctorUnsubscribe();
  }

  listenToDoctors() {
    const q = query(collection(this.firestore, 'users'), where('userType', '==', 'doctor'));
    this.doctorUnsubscribe = onSnapshot(q, snapshot => {
      this.doctors = snapshot.docs.map(docSnap => {
        const doctorData = docSnap.data();
        const doctor: LocalDoctor = {
          id: docSnap.id,
          uid: doctorData['uid'] || '',
          name: doctorData['name'] || 'Unknown',
          email: doctorData['email'] || 'N/A',
          specialty: doctorData['specialty'] || '',
          specialization: doctorData['specialization'] || [],
          experience: doctorData['experience'] || 0,
          hospital: doctorData['hospital'] || '',
          avatarUrl: doctorData['avatarUrl'] || doctorData['profileImage'] || 'assets/default-doctor.png'
        };
        return doctor;
      });
      this.isLoading = false;
    }, err => {
      console.error(err);
      this.toastr.error('Failed to load doctors');
      this.isLoading = false;
    });
  }

  openProfile(doctor: LocalDoctor) {
    this.router.navigate(['/doctor-profile-page', doctor.id]);
  }

  async openChat(doctor: LocalDoctor) {
    const auth = getAuth();
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    this.router.navigate(['/patientchat'], {
      queryParams: {
        selectedDoctorId: doctor.uid,
        selectedDoctorName: doctor.name,
        autoSelect: 'true'
      },
    });
  }
}

