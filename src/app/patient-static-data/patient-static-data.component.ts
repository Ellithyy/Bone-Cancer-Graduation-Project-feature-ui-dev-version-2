import { Component, OnInit } from '@angular/core';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import {CommonModule} from '@angular/common';

@Component({
  selector: 'app-patient-static-data',
  imports: [CommonModule],
templateUrl: './patient-static-data.component.html',
  styleUrls: ['./patient-static-data.component.scss']
})
export class PatientStaticDataComponent implements OnInit {
  
    patientData: any = null;

  async ngOnInit(): Promise<void> {
    const uid = auth.currentUser?.uid;

    if (uid) {
      const userRef = doc(db, 'userType', uid);
      const docSnap = await getDoc(userRef);

      if (docSnap.exists()) {
        this.patientData = docSnap.data();
      } else {
        console.log('No such document!');
      }
    } else {
      console.log('User not authenticated');
    }
  }

 
}
