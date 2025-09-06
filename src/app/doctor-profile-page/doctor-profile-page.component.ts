import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase'; // لازم يكون معمول في firebase.ts
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-doctor-profile',
  imports: [CommonModule],
  templateUrl: './doctor-profile-page.component.html',
  styleUrls: ['./doctor-profile-page.component.scss']
})
export class DoctorProfilePageComponent implements OnInit {
  doctorId!: string;
  doctorData: any = null;

  constructor(private route: ActivatedRoute) {}

  async ngOnInit() {
    this.doctorId = this.route.snapshot.paramMap.get('id')!;
    const docRef = doc(db, 'userType', this.doctorId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      this.doctorData = snap.data();
    }
  }
}
