import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgClass, NgIf } from '@angular/common';
import { CnnService, ScanResult } from '../cnn.service';
import { ToastrService } from 'ngx-toastr';
import { UserService } from './../user.service';
import { getPatientData } from '../firebase';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cnn',
  standalone: true,
  imports: [CommonModule, NgIf, NgClass],
  templateUrl: './cnn.component.html',
  styleUrls: ['./cnn.component.scss']
})
export class CnnComponent {
  selectedImage: File | null = null;
  previewUrl: string | ArrayBuffer | null = null;
  isLoading = false;
  errorMessage: string | null = null;
  result: ScanResult | null = null;
  resultReady: boolean = false;
  lastDiagnosisId: string | null = null;
  uploadedImageUrl: string | null = null;
  showUploadedImage: boolean = false;

  constructor(
    private cnnService: CnnService,
    private toastr: ToastrService,
    private userService: UserService,
    private router: Router
  ) {
    // Check if there's a stored diagnosis ID
    const storedDiagnosisId = localStorage.getItem('currentDiagnosisId');
    if (storedDiagnosisId) {
      this.lastDiagnosisId = storedDiagnosisId;
    }
  }

  setUploadedImage(url: string) {
    this.uploadedImageUrl = url;
    this.showUploadedImage = false;
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    // Validate file type
    if (!file.type.match('image.*')) {
      this.errorMessage = 'الملف يجب أن يكون صورة';
      return;
    }

    // Validate file size (e.g., 5MB max)
    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'حجم الصورة يجب ألا يتجاوز 5MB';
      return;
    }

    this.selectedImage = file;
    this.errorMessage = null;
    this.result = null;
    this.resultReady = false;

    const reader = new FileReader();
    reader.onload = () => {
      this.previewUrl = reader.result;
    };
    reader.readAsDataURL(file);
  }

  async onSubmit(): Promise<void> {
    if (!this.selectedImage) {
      this.errorMessage = 'من فضلك اختر صورة أولًا';
      this.toastr.warning('الرجاء اختيار صورة أولاً');
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;
    this.resultReady = false;

    try {
      console.log('🚀 بدأ الإرسال');

      const uid = localStorage.getItem('uid');
      if (!uid) throw new Error('المستخدم غير مسجل دخول');
      console.log('👤 UID:', uid);

      const patientData = await getPatientData(uid);
      console.log('📄 بيانات المريض:', patientData);

      if (!patientData?.name) {
        throw new Error('بيانات المريض ناقصة، الاسم مطلوب');
      }

      console.log('🧠 إرسال الصورة لتحليل الذكاء الصناعي...');
      const formData = new FormData();
      formData.append('image', this.selectedImage);
      const prediction = await this.cnnService.predictCancer(this.selectedImage).toPromise();
      console.log('✅ نتيجة التنبؤ:', prediction);
      if (!prediction) throw new Error('لم يتم إرجاع نتائج من التحليل');

      // Transform prediction to ensure all required properties exist
      const transformedResult: ScanResult = {
        suggestedTreatments: prediction.suggestedTreatments || [],
        prediction: prediction.prediction ?? 0,
        prediction_label: prediction.prediction_label || (prediction.prediction === 1 ? 'Malignant' : 'Benign'),
        confidence: prediction.confidence ?? 0,
        probabilities: prediction.probabilities || { benign: 0, malignant: 0 },
        bone_location: prediction.bone_location || 'غير معروف'
      };

      this.result = transformedResult;
      this.resultReady = true;

      if (!this.result || !this.result.prediction_label) {
        throw new Error('نتيجة التحليل غير صالحة');
      }
      const cancerTypeNormalized = this.result.prediction_label.trim().toLowerCase();
      // Prepare user data
      const userData = {
        birthdate: patientData.birthdate,
        name: patientData.name,
        phone: patientData.mobile || null,
        note: '',
        source: patientData.role || 'patient',
        userId: uid
      };

      console.log('📤 رفع الصورة على Firebase Storage...');
      const isDoctor = userData.source === 'doctor';
      // Pass the ScanResult object directly
      const docId = await this.cnnService.uploadImageAndSaveData(
        this.selectedImage,
        userData,
        this.result,
        isDoctor
      );
      
      this.lastDiagnosisId = docId;
      // Store the diagnosis ID in localStorage
      localStorage.setItem('currentDiagnosisId', docId);
      console.log('✅ Document ID:', docId);

      this.toastr.success('تم تحليل الصورة بنجاح');
      
      // Navigate to scan view and wait for it to complete
      await this.navigateToDiagnosisResult(docId);

    } catch (error: any) {
      console.error('❌ خطأ أثناء العملية:', error);
      this.handleError(error);
      this.resultReady = false;
    } finally {
      this.isLoading = false;
      console.log('🏁 انتهى الإرسال');
    }
  }

  private navigateToDiagnosisResult(diagnosisId: string): void {
    if (!diagnosisId) {
      console.error('No diagnosis ID available for navigation');
      return;
    }

    this.router.navigate(['/diagnosisResult', diagnosisId])
      .then(success => {
        if (!success) {
          console.error('Failed to navigate to diagnosis result');
          this.toastr.error('حدث خطأ أثناء التوجه لصفحة النتائج');
        }
      })
      .catch(err => {
        console.error('Navigation error:', err);
        this.toastr.error('فشل التوجه لصفحة النتائج');
      });
  }

  reset(): void {
    this.selectedImage = null;
    this.previewUrl = null;
    this.result = null;
    this.errorMessage = null;
    this.isLoading = false;
    this.resultReady = false;

    const input = document.getElementById('xray-upload') as HTMLInputElement;
    if (input) input.value = '';
  }

  get resultClass(): string {
    if (!this.result) return '';
    return this.result.prediction_label.toLowerCase();
  }

  private handleError(error: unknown): void {
    let errorMessage = 'حدث خطأ غير متوقع';
    
    if (error instanceof Error) {
      errorMessage = error.message;
      console.error(error.stack);
    } else if (typeof error === 'string') {
      errorMessage = error;
    }

    this.errorMessage = errorMessage;
    this.toastr.error(errorMessage);
  }

  public goToResult(): void {
    if (!this.lastDiagnosisId) {
      this.toastr.error('No diagnosis result available to show.');
      return;
    }
    this.navigateToDiagnosisResult(this.lastDiagnosisId);
  }
}