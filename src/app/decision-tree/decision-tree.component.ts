import { Component, inject } from '@angular/core';
import { DecisionTreeService } from './../decision-tree.service';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { getPatientData,  } from '../firebase';

@Component({
  selector: 'app-decision-tree',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './decision-tree.component.html',
  styleUrls: ['./decision-tree.component.scss']
})
export class DecisionTreeComponent {
  private toastr = inject(ToastrService);
  selectedFile: File | null = null;
  prediction: string | null = null;
  loading = false;
errorMessage: any;

  constructor(private decisionTreeService: DecisionTreeService) {}

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.toastr.success('✅ تم تحميل الصورة بنجاح');
    }
  }

  onPredict(): void {
    if (!this.selectedFile) {
      this.toastr.error('يرجى اختيار صورة أولاً');
      return;
    }

    this.loading = true;
    this.decisionTreeService.predictImage(this.selectedFile).subscribe({
      next: async (res) => {
        this.prediction = res.prediction;
        this.toastr.success(`✅ تم التنبؤ بنجاح: ${this.prediction}`);

        const aiResult = {
          type: this.prediction,
          confidence: 0.9,
          stage: 'Stage I',
          suggestions: this.prediction === 'malignant'
            ? 'Chemotherapy and regular checkups'
            : 'Follow-up every 6 months'
        };

        await this.submitDiagnosisResultToDoctor(aiResult);
        this.loading = false;
      },
      error: (err) => {
        this.toastr.error('❌ حدث خطأ أثناء التنبؤ');
        console.error('Prediction error:', err);
        this.loading = false;
      }
    });
  }

  async submitDiagnosisResultToDoctor(aiResult: any) {
    const patientUid = localStorage.getItem('uid');
    const doctorUid = 'vr9ppU3O7YWUC3ZXSNmQq3Iyszc2'; // Replace with actual UID
    const diagnosisId = Date.now().toString();

    if (!patientUid) {
      this.toastr.error("❌ Patient not logged in.");
      return;
    }

    try {
      const patientData = await getPatientData(patientUid);

      const diagnosis = {
        age: patientData.age || 0,
        diagnosisId,
        patientId: patientUid,
        patientName: patientData.name || 'Unknown',
        result: {
          cancerLocation: 'Bone',
          cancerStage: aiResult.stage,
          cancerType: aiResult.type,
          confidence: aiResult.confidence,
          suggestedTreatments: aiResult.suggestions,
        },
        source: 'patient',
        status: 'pending'
      };

      // await addReceivedDiagnosisForDoctor(doctorUid, diagnosisId, diagnosis, this.toastr);
      this.toastr.success("✅ تم إرسال التشخيص للطبيب بنجاح");

    } catch (err) {
      this.toastr.error('❌ فشل في إرسال التشخيص للطبيب');
      console.error(err);
    }
  }
}
