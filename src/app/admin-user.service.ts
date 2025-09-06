import { Injectable } from '@angular/core';
import { Firestore, collection, collectionData, deleteDoc, doc, getDoc, updateDoc, query, where, getCountFromServer, getDocs } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { CollectionReference, DocumentData } from '@firebase/firestore';

@Injectable({
  providedIn: 'root'
})
export class AdminUserService {
  private usersCollection: CollectionReference<DocumentData>;
  private diagnosisCollection: CollectionReference<DocumentData>;
  private reportsCollection: CollectionReference<DocumentData>;

  constructor(private firestore: Firestore) {
    this.usersCollection = collection(this.firestore, 'users');
    this.diagnosisCollection = collection(this.firestore, 'diagnosisHistory');
    this.reportsCollection = collection(this.firestore, 'reports');
  }

  getUsersByType(type: string): Observable<any[]> {
    const q = query(this.usersCollection, where('userType', '==', type));
    return collectionData(q, { idField: 'id' }) as Observable<any[]>;
  }

  deleteUser(userId: string): Promise<void> {
    const userDoc = doc(this.firestore, 'users', userId);
    return deleteDoc(userDoc);
  }

  makeAdmin(userId: string): Promise<void> {
    const userDoc = doc(this.firestore, 'users', userId);
    return updateDoc(userDoc, { userType: 'admin' });
  }

  changeUserType(userId: string, newType: string): Promise<void> {
    const userDoc = doc(this.firestore, 'users', userId);
    return updateDoc(userDoc, { userType: newType });
  }

  getUserById(userId: string): Promise<DocumentData> {
    const userDoc = doc(this.firestore, 'users', userId);
    return getDoc(userDoc).then(docSnap => {
      const data = docSnap.data();
      if (!data) {
        throw new Error('User not found');
      }
      return data;
    });
  }
  getDiagnoses(): Promise<any[]> {
  const ref = collection(this.firestore, 'diagnosisHistory');
  return getDocs(ref).then(snapshot => snapshot.docs.map(doc => doc.data()));
}


  async getUserCountByType(type: string): Promise<number> {
    const q = query(this.usersCollection, where('userType', '==', type));
    const snapshot = await getCountFromServer(q);
    return snapshot.data().count;
  }

  async getTotalUserCount(): Promise<number> {
    const snapshot = await getCountFromServer(this.usersCollection);
    return snapshot.data().count;
  }

  async getDiagnosisCount(): Promise<number> {
    const snapshot = await getCountFromServer(this.diagnosisCollection);
    return snapshot.data().count;
  }

  async getReportsCount(): Promise<number> {
    const snapshot = await getCountFromServer(this.reportsCollection);
    return snapshot.data().count;
  }

  toggleSuspension(userId: string, suspend: boolean): Promise<void> {
    const userDoc = doc(this.firestore, 'users', userId);
    return updateDoc(userDoc, { isSuspended: suspend });
  }
}