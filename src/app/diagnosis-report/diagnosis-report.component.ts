// ✅ diagnosis-report.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

@Component({
  selector: 'app-diagnosis-report',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './diagnosis-report.component.html',
  styleUrls: ['./diagnosis-report.component.scss']
})
export class DiagnosisReportComponent implements OnInit {
  diagnosisData: any;
  isLoading = true;
  errorMessage = '';

  constructor(private route: ActivatedRoute) {}

  async ngOnInit() {
    try {
      const id = this.route.snapshot.paramMap.get('id');
      if (!id) throw new Error('Missing report ID in URL');

      const docRef = doc(db, 'diagnosisHistory', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        this.diagnosisData = docSnap.data();
        console.log('📄 Diagnosis data loaded:', this.diagnosisData);
      } else {
        this.errorMessage = 'Diagnosis report not found.';
      }
    } catch (error) {
      console.error('❌ Error loading diagnosis report:', error);
      this.errorMessage = 'Something went wrong while loading the report.';
    } finally {
      this.isLoading = false;
    }
  }
}