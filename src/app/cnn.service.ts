import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { db } from './firebase';
import { collection, Timestamp, doc, setDoc } from 'firebase/firestore';

export interface ScanResult {
  prediction: number;
  prediction_label: 'Benign' | 'Malignant';
  confidence: number;
  probabilities: {
    benign: number;
    malignant: number;
  };
  bone_location?: string;
  suggestedTreatments?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class CnnService {
  private apiUrl = 'http://localhost:5000/cnnpredict';

  constructor(private http: HttpClient) {}

  // ✅ توقع الإصابة بالسرطان
  predictCancer(image: File): Observable<ScanResult> {
    if (!image) {
      return throwError(() => new Error('No image provided'));
    }

    const formData = new FormData();
    formData.append('image', image, image.name);

    return this.http.post<ScanResult>(this.apiUrl, formData).pipe(
      catchError(this.handleError)
    );
  }

  // ✅ رفع الصورة وحفظ البيانات في Firebase
  async uploadImageAndSaveData(
    file: File,
    userData: any,
    result: ScanResult,
    isDoctor: boolean
  ): Promise<string> {
    try {
      console.log('📦 بدء تجهيز البيانات للحفظ...');

      const diagnosisId = doc(collection(db, 'diagnosisHistory')).id;
      const age = this.calculateAge(userData.birthdate);

      const updatedData = {
        patientName: userData.name ?? 'غير معروف',
        age: age ?? null,
        phone: userData.phone ?? null,
        note: userData.note ?? '',
        date: Timestamp.now(),
        result: {
          cancerLocation: result.bone_location ?? 'غير معروف',
          cancerStage: 'None',
          cancerType: result.prediction_label,
          confidence: result.confidence ?? 0
        },
        probabilities: result.probabilities,
        suggestedTreatments: result.suggestedTreatments ?? [],
        sentAt: new Date(),
        source: isDoctor ? 'doctor' : 'patient',
        status: 'reviewed',
        userId: userData.userId ?? 'unknown'
      };

      await setDoc(doc(db, 'diagnosisHistory', diagnosisId), updatedData);

      console.log('✅ البيانات اتحفظت في diagnosisHistory');
      return diagnosisId;
    } catch (error) {
      console.error('❌ خطأ أثناء الحفظ:', error);
      throw error;
    }
  }

  // ✅ دالة حساب العمر
  private calculateAge(birthdate: string): number {
    const birth = new Date(birthdate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }

  // ✅ معالجة الأخطاء
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Unknown error occurred';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      errorMessage = `Server Error [${error.status}]: ${error.message}`;
    }

    console.error('[CNN Service Error]', errorMessage);
    return throwError(() => errorMessage);
  }
}
