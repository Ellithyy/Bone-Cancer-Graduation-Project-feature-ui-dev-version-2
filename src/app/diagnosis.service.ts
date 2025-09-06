import { Injectable } from '@angular/core';
import {
  collection,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from './firebase'; // Adjusted import to use exported db and auth
import { v4 as uuidv4 } from 'uuid';



@Injectable({
  providedIn: 'root',
})
export class DiagnosisService {
  private db = db;
  private auth = auth;

  constructor() {}

  // ✅ إضافة تشخيص جديد للمريض
  async addDiagnosis(result: string, imageUrl: string | null = null, status: string = 'pending') {
    const user = this.auth.currentUser;
    if (!user) throw new Error('User not logged in');
  
    const diagnosisId = uuidv4(); // ← نولّد ID جديد زي الموبايل
  
    const diagnosisData = {
      diagnosisId: diagnosisId,
      userId: user.uid,
      result: result,
      imageUrl: imageUrl,
      date: serverTimestamp(),
      status: status, // 🔥 نحط الstatus اللي جاي من البراميتر
    };
  
    await setDoc(doc(this.db, 'diagnosisHistory', diagnosisId), diagnosisData);
  
    return diagnosisId;
  }
  
  // ✅ جلب كل تشخيصات المريض
  async getPatientDiagnoses(userId: string): Promise<any[]> {
    const q = query(
      collection(this.db, 'diagnosisHistory'),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  // ✅ جلب كل الأطباء
  async getDoctors(): Promise<any[]> {
    const q = query(
      collection(this.db, 'users'),
      where('userType', '==', 'Doctor')
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  // ✅ إرسال تشخيص إلى دكتور
  async sendDiagnosisToDoctor(diagnosisId: string, doctorId: string, diagnosisData: any) {
    await setDoc(
      doc(this.db, 'users', doctorId, 'received_diagnoses', diagnosisId),
      {
        ...diagnosisData,
        status: 'pending',
        source: 'patient',
        sentAt: new Date(),
        doctorId: doctorId,
        diagnosisId: diagnosisId,
      }
    );

    // تحديث التشخيص في history
    const historyRef = doc(this.db, 'diagnosisHistory', diagnosisId);
    await setDoc(historyRef, { doctorId: doctorId, status: 'pending' }, { merge: true });
  }
}
