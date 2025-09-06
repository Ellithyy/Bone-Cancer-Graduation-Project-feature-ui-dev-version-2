import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { db, storage } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, Timestamp, doc, setDoc } from 'firebase/firestore';
import { addDiagnosisResultForPatient } from './firebase'; 

export interface ScanResult {
  bone_location?: string;
  cancer_prediction: number;
  prediction_label: 'Benign' | 'Malignant';
  confidence: number;
  probabilities: {
    benign: number;
    malignant: number;
  };
  suggestedTreatments?: string[];
}


@Injectable({
  providedIn: 'root',
})
export class SvmService {
  // private apiUrl = 'http://localhost:5000/analyze'; // عدّل الرابط حسب Flask API

private apiUrl = 'http://localhost:5000/analyze';

  constructor(private http: HttpClient) {}

  predictSVM(imageData: FormData): Observable<any> {
    return this.http.post<any>(this.apiUrl, imageData).pipe(
      catchError(this.handleError)
    );
  }

  predictCancer(image: File): Observable<ScanResult> {
  if (!image) {
    return throwError(() => new Error('No image provided'));
  }

  const formData = new FormData();
  formData.append('image', image, image.name);

  return this.http.post<ScanResult>(this.apiUrl, formData).pipe(
    catchError(error => {
      console.error('HTTP Error:', error);
      return throwError(() => new Error(`Server returned code: ${error.status}, message: ${error.message}`));
    })
  );
}


  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Unknown error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Server Error [${error.status}]: ${error.message}`;
    }

    console.error('[SVM Service Error]', errorMessage);
    return throwError(() => errorMessage);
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
    prediction: {cancerType: string; prediction: number; confidence: number; suggestedTreatments?: any[]; cancerLocation?: string },
    isDoctor: boolean
  ): Promise<string> {
    try {
      console.log('📦 بدء تجهيز البيانات للحفظ...');
  
      const diagnosisId = doc(collection(db, 'diagnosisHistory')).id;
  
      // 🧮 حساب العمر
      const age = this.calculateAge(userData.birthdate);
  
      // 🧠 تبسيط نوع السرطان (label)
      const predictionLabel = prediction.prediction === 1 ? 'Malignant' : 'Benign';

      // Upload image to Cloudinary first
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'dataset');
      formData.append('folder', 'scan_images');

      const cloudinaryResponse = await fetch(`https://api.cloudinary.com/v1_1/du6o54ldk/image/upload`, {
        method: 'POST',
        body: formData
      }).then(res => res.json());

      if (!cloudinaryResponse.secure_url) {
        throw new Error('Failed to upload image to Cloudinary');
      }
  
      const updatedData = {
        patientName: userData.name ?? 'غير معروف',
        age: age ?? null,
        phone: userData.mobile ?? null,
        note: userData.note ?? '',
        date: Timestamp.now(),
        result: {
          cancerLocation: prediction.cancerLocation ?? 'Unknown',
          cancerStage: 'None',
          cancerType: prediction.cancerType,
          confidence: prediction.confidence ?? 0,
          imageUrl: cloudinaryResponse.secure_url // Store the scan image URL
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
