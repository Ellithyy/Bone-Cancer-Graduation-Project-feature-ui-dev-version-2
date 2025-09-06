import { Component, OnInit, inject } from '@angular/core';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-diagnosis-history-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './diagnosis-history-view.component.html',
  styleUrls: ['./diagnosis-history-view.component.scss']
})
export class DiagnosisHistoryViewComponent implements OnInit {
  private firestore = inject(Firestore);
  diagnosisId: string = history.state?.diagnosisId || '';
  diagnosisData: any = null;
  isLoading = true;
  private route = inject(ActivatedRoute);

ngOnInit(): void {
  this.route.paramMap.subscribe(params => {
    this.diagnosisId = params.get('id') || '';
    if (!this.diagnosisId) {
      console.error('❌ diagnosisId is missing in URL.');
      this.isLoading = false;
      return;
    }
    this.loadDiagnosis();
  });
}


  async loadDiagnosis() {
    try {
      const ref = doc(this.firestore, 'diagnosisHistory', this.diagnosisId);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        this.diagnosisData = snap.data();
      } else {
        console.warn('❗ Diagnosis not found in Firestore.');
        this.diagnosisData = null;
      }
    } catch (error) {
      console.error('🔥 Error loading diagnosis:', error);
    } finally {
      this.isLoading = false;
    }
  }
  showScanImage(url: string) {
  const dialog = document.createElement('dialog');
  dialog.style.border = 'none';
  dialog.style.padding = '0';
  dialog.style.borderRadius = '12px';
  dialog.innerHTML = `
    <img src="${url}" style="max-width: 90vw; max-height: 90vh; border-radius: 10px;" />
    <form method="dialog">
      <button style="
        margin-top: 10px;
        padding: 8px 16px;
        border: none;
        background-color: #1976d2;
        color: white;
        border-radius: 5px;
        cursor: pointer;
      ">Close</button>
    </form>
  `;
  document.body.appendChild(dialog);
  dialog.showModal();
  dialog.addEventListener('close', () => dialog.remove());
}

}
