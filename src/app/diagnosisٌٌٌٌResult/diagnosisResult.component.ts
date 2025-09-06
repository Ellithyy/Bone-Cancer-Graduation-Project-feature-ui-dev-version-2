import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { jsPDF } from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import * as QRCode from 'qrcode';
import { query, where } from 'firebase/firestore';
import { ActivatedRoute } from '@angular/router';
import { doc, getDoc } from 'firebase/firestore';

@Component({
  selector: 'app-diagnosis-result',
  imports: [CommonModule],
  
templateUrl: './diagnosisResult.component.html',
  styleUrls: ['./diagnosisResult.component.scss']
})
export class DiagnosisResultComponent implements OnInit {
   diagnosisList: any[] = [];
  isLoading = true;
  result: any;
  currentYear = new Date().getFullYear();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService
  ) {}

   ngOnInit(): void {
    this.loadDiagnosis();
  }

private async loadDiagnosis(): Promise<void> {
  try {
    const diagnosisId = this.route.snapshot.paramMap.get('id');

    if (!diagnosisId) {
      this.handleInvalidId();
      return;
    }

    const docRef = doc(db, 'diagnosisHistory', diagnosisId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      this.handleMissingDiagnosis();
      return;
    }

    this.diagnosisList = [{ id: docSnap.id, ...docSnap.data() }];
    this.result = this.diagnosisList[0]?.result;

    const confidence = this.result?.confidence ?? 0;
    const age = this.diagnosisList[0]?.age ?? 30;

    if (this.result?.cancerType === 'Malignant') {
      const stage = this.getCancerStage(confidence);
      this.result.cancerStage = stage;
      this.diagnosisList[0].suggestedTreatments = this.getSuggestedTreatments(stage, age);
    } else {
      this.result.cancerStage = 'Benign';
      this.diagnosisList[0].suggestedTreatments = this.getBenignTreatments();
    }

    console.log('✅ Final Diagnosis Loaded:', this.diagnosisList);

  } catch (error) {
    this.handleLoadError(error);
  } finally {
    this.isLoading = false;
  }
}



getCancerStage(confidence: number): string {
  if (confidence >= 0.75) return 'Critical';
  else if (confidence >= 0.6) return 'Advanced';
  else return 'Early';
}

getSuggestedTreatments(stage: string, age: number): string[] {
  if (stage === 'Early') {
    return [
      'Limb-sparing surgery suggested.',
      'Follow-up MRI every 6 months.',
      'Regular orthopedic consultation.'
    ];
  } else if (stage === 'Advanced') {
    return age <= 18
      ? [
          'Multi-agent chemotherapy initiated.',
          'Neoadjuvant chemo recommended.',
          'Surgical resection after chemo if eligible.'
        ]
      : [
          'Surgical excision with adjunct chemotherapy.',
          'Consider radiation therapy for inaccessible tumors.'
        ];
  } else {
    return [
      'Aggressive chemotherapy protocol.',
      'Whole-body metastasis assessment (PET scan).',
      'Consider targeted therapy if genetic markers detected.'
    ];
  }
}

getBenignTreatments(): string[] {
  return [
    'Follow-up X-ray in 6 months.',
    'Monitor for any new symptoms.',
    'Consult orthopedic specialist if changes occur.'
  ];
}



   private handleInvalidId(): void {
    this.toastr.error('Invalid diagnosis ID');
    this.router.navigate(['/patienthistory']);
  }

  private handleMissingDiagnosis(): void {
    this.toastr.warning('Diagnosis not found');
    this.router.navigate(['/patienthistory']);
  }

  private handleLoadError(error: any): void {
    console.error('Failed to load diagnosis:', error);
    this.toastr.error('Failed to load diagnosis data');
    this.router.navigate(['/patienthistory']);
  }

handleSendToDoctor() {
  if (this.diagnosisList.length === 0) return;

  const diagnosis = this.diagnosisList[0];
  this.router.navigate(['/connect-with-doctor'], {
    state: {
      diagnosisId: diagnosis.id,
      patientId: diagnosis.userId,
      patientName: diagnosis.patientName,
      age: diagnosis.age,
      cancerType: diagnosis.result?.cancerType,
      cancerStage: diagnosis.result?.cancerStage,
      cancerLocation: diagnosis.result?.cancerLocation,
      suggestedTreatments: diagnosis.suggestedTreatments,
      confidence: diagnosis.result?.confidence
    }
  });
}


  async handleDownloadReport() {
    const diagnosis = this.diagnosisList[0];
    if (!diagnosis || !diagnosis.result) {
      alert("⚠️ No diagnosis data available.");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("🦴 Bone Cancer Diagnosis Report", 20, 20);
    doc.setLineWidth(0.5);
    doc.line(20, 25, 190, 25);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Patient Name: ${diagnosis.patientName}`, 20, 40);
    doc.text(`User ID: ${diagnosis.userId}`, 20, 50);
    doc.text(`Date: ${diagnosis.date?.toDate()?.toLocaleDateString() ?? 'N/A'}`, 20, 60);
    doc.text(`Cancer Type: ${diagnosis.result?.cancerType ?? 'N/A'}`, 20, 70);
    doc.text(`Stage: ${diagnosis.result?.cancerStage ?? 'N/A'}`, 20, 80);
    doc.text(`Location: ${diagnosis.result?.cancerLocation ?? 'N/A'}`, 20, 90);
    doc.text(`Confidence: ${(diagnosis.result?.confidence ? (diagnosis.result.confidence * 100).toFixed(1) : 'N/A')}%`, 20, 100);
    doc.text(`Result: ${diagnosis.result?.cancerType === 'Malignant' ? 'Positive - Malignant' : 'Negative - Benign'}`, 20, 110);

    let y = 120;
    if (diagnosis.suggestedTreatments?.length) {
      doc.text("Suggested Treatments:", 20, y);
      y += 10;
      diagnosis.suggestedTreatments.forEach((t: string, i: number) => {
        doc.text(`- ${t}`, 25, y + i * 10);
      });
      y += diagnosis.suggestedTreatments.length * 10 + 10;
    }

    doc.text(`Status: ${diagnosis.status ?? 'N/A'}`, 20, y); y += 10;
    doc.text(`Source: ${diagnosis.source ?? 'N/A'}`, 20, y); y += 10;
    if (diagnosis.sentAt) {
      doc.text(`Sent At: ${diagnosis.sentAt?.toDate()?.toLocaleString() ?? 'N/A'}`, 20, y); y += 10;
    }

    doc.setTextColor(150, 0, 0);
    doc.text("⚠️ AI-based diagnosis. Always consult a doctor.", 20, y + 10);

    const diagnosisId = this.route.snapshot.queryParamMap.get('id');

    const qrData = `https://osteodiagnost.app/report/${diagnosisId}`;
    const qrBase64 = await QRCode.toDataURL(qrData);

    doc.addImage(qrBase64, 'PNG', 150, y + 20, 40, 40);
    console.log("QR link being encoded:", qrData);

    doc.save("Diagnosis Report.pdf");
  }

  goBack() {
    this.router.navigate(['/PatientDashboard']);
  }

  navigateToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  navigateToHistory() {
    this.router.navigate(['/patienthistory']);
  }
}