import { Component, OnInit, inject } from '@angular/core';
import { Firestore, collection, query, where, getDocs, doc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reviewed-diagnoses',
  imports: [CommonModule],
  templateUrl: './reviewed-diagnoses.component.html',
  styleUrls: ['./reviewed-diagnoses.component.scss']
})
export class ReviewedDiagnosesComponent implements OnInit {
  private firestore = inject(Firestore);
  private auth = inject(Auth);
  reviewedDiagnoses: any[] = [];
  isLoading = true;
  diagnoses: any[] = [];
  



async ngOnInit() {
    const user = this.auth.currentUser;
    if (!user) return;

    const ref = collection(this.firestore, `users/${user.uid}/received_diagnoses`);
    const q = query(ref, where('status', 'in', ['accepted', 'rejected']));
    const snapshot = await getDocs(q);
    this.diagnoses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    this.isLoading = false;

    this.fetchReviewed();
  }
  

viewHistory(diagnosisId: string) {
  history.pushState({}, '', '/diagnosis-history-view');
  window.location.reload();
}


  async fetchReviewed() {
    const user = this.auth.currentUser;
    if (!user) return;

    const ref = collection(this.firestore, `users/${user.uid}/received_diagnoses`);
    const q = query(ref, where('status', 'in', ['accepted', 'rejected']));
    const snapshot = await getDocs(q);

    this.reviewedDiagnoses = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    this.isLoading = false;
  }
}
