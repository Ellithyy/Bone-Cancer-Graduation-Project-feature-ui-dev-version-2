import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { jsPDF } from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import * as QRCode from 'qrcode';





@Component({
  selector: 'app-diagnosis-result',
  imports: [CommonModule],
  
templateUrl: './diagnosis-result.component.html',
  styleUrls: ['./diagnosis-result.component.scss']
})
export class DiagnosisResultComponent implements OnInit {
  currentYear: number = new Date().getFullYear();
  diagnosisList: any[] = [];
  isLoading = true;
  result: any;
  

  constructor(private router: Router, private toastr: ToastrService) {}

  async ngOnInit() {
    try {
      const uid = localStorage.getItem('uid');
      if (!uid) throw new Error('لم يتم العثور على UID');
  
      const snapshot = await getDocs(collection(db, 'diagnosisHistory'));
      const allDocs = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as { userId: string }) }));
  
      this.diagnosisList = allDocs.filter(doc => doc.userId === uid);
  
      if (this.diagnosisList.length === 0) {
        this.toastr.warning('لا توجد نتائج تشخيص مرتبطة بحسابك');
      } else {
        this.result = this.diagnosisList[0]?.result;
      }
  
      console.log('✅ بيانات المستخدم:', this.diagnosisList);
    } catch (error) {
      console.error('❌ فشل في تحميل البيانات:', error);
      this.toastr.error('فشل في تحميل بيانات التشخيص');
    } finally {
      this.isLoading = false;
    }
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

    const diagnosisId = diagnosis.id;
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
    this.router.navigate(['/patient-history']);
  }
}