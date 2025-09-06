import { Component, OnInit } from '@angular/core';
import {
  collection,
  getDocs,
  updateDoc,
  doc
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-doctor-inbox',
  imports: [CommonModule],
  templateUrl: './doctor-inbox.component.html',
  styleUrls: ['./doctor-inbox.component.scss']
})
export class DoctorInboxComponent implements OnInit {
   receivedDiagnoses: any[] = [];
  isLoading = true;
  

async ngOnInit() {
    const user = auth.currentUser;
    if (!user) return;

    const inboxRef = collection(db, 'users', user.uid, 'received_diagnoses');
    const snapshot = await getDocs(inboxRef);
    this.receivedDiagnoses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    this.isLoading = false;
  }
   async markAsReviewed(diagnosisId: string) {
    const user = auth.currentUser;
    if (!user) return;

    const docRef = doc(db, 'users', user.uid, 'received_diagnoses', diagnosisId);
    await updateDoc(docRef, {
      status: 'reviewed'
    });

    this.receivedDiagnoses = this.receivedDiagnoses.map(d =>
      d.id === diagnosisId ? { ...d, status: 'reviewed' } : d
    );
  }
}
