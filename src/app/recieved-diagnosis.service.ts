import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReceivedDiagnosisService {

  constructor(private firestore: AngularFirestore) {}

  getReceivedDiagnoses(doctorUid: string) {
    try {
      return this.firestore
        .collection(`doctors/${doctorUid}/received_diagnoses`)
        .valueChanges({ idField: 'diagnosisId' });
    } catch (error) {
      console.error("Error fetching received diagnoses: ", error);
      return throwError(() => error);
    }
  }
  sendDiagnosisToDoctor(data: any, doctorUid: string) {
  try {
    return this.firestore
      .collection(`doctors/${doctorUid}/received_diagnoses`)
      .add(data);
  } catch (error) {
    console.error("Error sending diagnosis: ", error);
    return throwError(() => error);
  }
}

}


