import { Component, OnInit } from '@angular/core';
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

interface Diagnosis {
  id: string;
  patientName: string;
  cancerType: string;
  cancerStage: string;
  confidence: number;
  status: 'pending' | 'reviewed' | 'completed';
  imageUrl: string;
  assignedAt: any;
  // Add other fields as needed
}

@Component({
  selector: 'app-received-diagnoses',
  imports: [CommonModule, MatCardModule, MatProgressSpinnerModule],
  templateUrl: './recieved-diagnosis.component.html',
  styleUrls: ['./recieved-diagnosis.component.scss'],
  standalone: true
})
export class ReceivedDiagnosesComponent implements OnInit {
  diagnoses: Diagnosis[] = [];
  isLoading = true;

  constructor(private toastr: ToastrService) {}

  async ngOnInit() {
    await this.loadDiagnoses();
  }

  async loadDiagnoses() {
    try {
      this.isLoading = true;
      const user = auth.currentUser;
      if (!user) return;

      const q = query(
        collection(db, `users/${user.uid}/received_diagnoses`),
        where('status', '==', 'pending')
      );
      
      const querySnapshot = await getDocs(q);
      this.diagnoses = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Diagnosis));

    } catch (error) {
      console.error('Error loading diagnoses:', error);
      this.toastr.error('Failed to load diagnoses');
    } finally {
      this.isLoading = false;
    }
  }

  async startReview(diagnosisId: string) {
    try {
      const user = auth.currentUser;
      if (!user) return;

      await updateDoc(doc(db, `users/${user.uid}/received_diagnoses`, diagnosisId), {
        status: 'reviewed',
        reviewedAt: serverTimestamp()
      });

      // Also update the main diagnosis record
      await updateDoc(doc(db, 'diagnosisHistory', diagnosisId), {
        status: 'reviewed'
      });

      this.toastr.success('Diagnosis review started');
      await this.loadDiagnoses(); // Refresh the list
    } catch (error) {
      console.error('Error starting review:', error);
      this.toastr.error('Failed to start review');
    }
  }
}