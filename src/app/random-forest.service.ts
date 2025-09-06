import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { db, storage } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, Timestamp, doc, setDoc } from 'firebase/firestore';
import { addDiagnosisResultForPatient } from './firebase'; // تأكد من المسار الصحيح لهذا الملف

export interface ScanResult {
  cancerType: any;
  suggestedTreatments: never[];
  prediction: number;
  prediction_label: 'Benign' | 'Malignant';
  confidence: number;
  probabilities: {
    benign: number;
    malignant: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class RandomForestService {
  private apiUrl = 'http://localhost:5000/predict';

  constructor(private http: HttpClient) {}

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

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage: string;
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client error: ${error.error.message}`;
    } else {
      errorMessage = `Server error: ${error.status} - ${error.message}`;
      if (error.error?.error) {
        errorMessage += ` | Details: ${error.error.error}`;
      }
    }
    
    return throwError(() => new Error(errorMessage));
  }


  calculateAge(birthdate: string): number {
    const birth = new Date(birthdate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }
  
  
async uploadImageAndSaveData(
  file: File,
  userData: any,
  prediction: { prediction: number; confidence: number },
  isDoctor: boolean
): Promise<string> {
  try {
    console.log('📦 بدء تجهيز البيانات للحفظ...');

    const diagnosisId = doc(collection(db, 'diagnosisHistory')).id;

    // 🧮 حساب العمر
    const age =this.calculateAge(userData.birthdate);

    // 🧠 تبسيط نوع السرطان (label)
    const predictionLabel = prediction.prediction === 1 ? 'Malignant' : 'Benign';

    const updatedData = {
      
      patientName: userData.name ?? 'غير معروف',
      age: age ?? null,
      phone: userData.mobile ?? null,
      note: userData.note ?? '',
      date: Timestamp.now(),
      result: {
        cancerLocation: 'Femur',
        cancerStage: 'None',
        cancerType: predictionLabel,
        confidence: prediction.confidence ?? 0,
      },
      suggestedTreatments: [
        "Follow-up X-ray in 6 months.",
        "Monitor for any new symptoms.",
        "Consult orthopedic specialist if changes occur."
      ],
      sentAt: new Date(),
      source: isDoctor ? 'doctor' : 'patient',
      status: 'reviewed',
      userId: userData.userId ?? 'unknown',

    };

    await setDoc(doc(db, 'diagnosisHistory', diagnosisId), updatedData);

    console.log('✅ البيانات اتحفظت في diagnosisHistory');
    return diagnosisId;
  } catch (error) {
    console.error('❌ خطأ أثناء الحفظ:', error);
    throw error;
  }
}
  
  
  
}