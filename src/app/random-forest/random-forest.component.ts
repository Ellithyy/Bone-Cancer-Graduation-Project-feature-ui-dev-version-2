import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RandomForestService, ScanResult } from '../random-forest.service';
import { ToastrService } from 'ngx-toastr';
import { getPatientData, saveScanResults } from '../firebase';
import { UserService } from './../user.service';
import { FooterComponent } from "../footer/footer.component";
import { doc, setDoc } from '@angular/fire/firestore';
import { v4 as uuidv4 } from 'uuid'; // لو مش عندك، شغّل: npm install uuid


@Component({
  selector: 'app-random-forest',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './random-forest.component.html',
  styleUrls: ['./random-forest.component.scss']
})
export class RandomForestComponent {
  selectedFile: File | null = null;
  previewUrl: string | ArrayBuffer | null = null;
  isLoading = false;
  errorMessage: string | null = null;
  result: ScanResult | null = null;
  

  constructor(
    private rfService: RandomForestService,
    private toastr: ToastrService,
    private userService: UserService
  ) {}

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    this.selectedFile = file;
    this.errorMessage = null;
    this.result = null;

    const reader = new FileReader();
    reader.onload = () => {
      this.previewUrl = reader.result;
    };
    reader.readAsDataURL(file);
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  async onSubmit(): Promise<void> {
    if (!this.selectedFile) {
      this.errorMessage = 'من فضلك اختر صورة أولًا';
      console.log('❌ لم يتم اختيار صورة');
      return;
    }
  
    this.isLoading = true;
    this.errorMessage = null;
  
    try {
      console.log('🚀 بدأ الإرسال');
  
      // 🧑‍⚕️ تحقق من المستخدم
      const uid = localStorage.getItem('uid');
      console.log('👤 UID:', uid);
      if (!uid) throw new Error('المستخدم غير مسجل دخول');
  
      // 📄 بيانات المريض من Firestore
      const patientData = await getPatientData(uid);
      console.log('📄 بيانات المريض:', patientData);
  
      if (!patientData || !patientData.name) {
        throw new Error('بيانات المريض ناقصة، الاسم مطلوب');
      }
  
      // 🤖 توقع الإصابة بالسرطان
      console.log('🧠 إرسال الصورة لتحليل الذكاء الصناعي...');
      const prediction = await this.rfService.predictCancer(this.selectedFile).toPromise();
      console.log('✅ نتيجة التنبؤ:', prediction);
  
      this.result = prediction ?? null;
      if (!this.result) throw new Error('لم يتم إرجاع نتائج من التحليل');
  
      // 📝 بيانات التشخيص
      const diagnosis = {
        prediction: this.result.cancerType === 'Malignant' ? 1 : 0,
        confidence: this.result.confidence,
        suggestedTreatments: this.result.suggestedTreatments || []
      };
  
      // 🧠 بيانات المستخدم لتخزينها
      const userData = {
        birthdate: patientData.birthdate,
        name: patientData.name,            
        phone: patientData.mobile ?? null,
        note: '', // تقدر تضيف ملاحظة لاحقًا
        source: patientData.role || 'patient',
        userId:uid
      };
  
      console.log('📤 رفع الصورة على Firebase Storage...');
      const isDoctor = userData.source === 'Doctor';
      const docId = await this.rfService.uploadImageAndSaveData(this.selectedFile, userData, diagnosis, isDoctor);
      console.log('✅ الصورة والبيانات اترفعوا بنجاح. Document ID:', docId);
  
      this.toastr.success('تم إرسال البيانات بنجاح. ID: ' + docId);
    } catch (error: any) {
      console.error('❌ خطأ أثناء العملية:', error);
      this.handleError(error);
    } finally {
      this.isLoading = false;
      console.log('🏁 انتهى الإرسال');
    }
  }
  
  

  

  reset(): void {
    this.selectedFile = null;
    this.previewUrl = null;
    this.result = null;
    this.errorMessage = null;
    this.isLoading = false;

    const input = document.getElementById('xray-upload') as HTMLInputElement;
    if (input) input.value = '';
  }

  get resultClass(): string {
    if (!this.result) return '';
    return this.result.prediction_label.toLowerCase();
  }

  private handleError(error: unknown): void {
    if (error instanceof Error) {
      this.errorMessage = error.message;
      this.toastr.error(error.message);
    } else {
      this.errorMessage = 'An unknown error occurred';
      this.toastr.error('An unknown error occurred');
    }
    console.error(error);
  }
}
