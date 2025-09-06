import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-scan-view',
  imports: [CommonModule],
  templateUrl: './scan-view.component.html',
  styleUrl: './scan-view.component.scss'
})
export class ScanViewComponent implements OnInit, OnDestroy {
  private firestore = inject(Firestore);
  private routeSubscription: Subscription | null = null;
  
  scanImageUrl: string | null = null;
  showScanDialog: boolean = false;
  scanId: string | null = null;
  diagnosisImageUrl: string | null = null;
  isReceivedDiagnosis: boolean = false;
  isLoading: boolean = true;
  zoomLevel: number = 1;
  rotationAngle: number = 0;

  constructor(
    private toastr: ToastrService, 
    private route: ActivatedRoute,
    private router: Router
  ) {}

  @HostListener('document:keydown.escape')
  handleEscapeKey() {
    if (this.showScanDialog) {
      this.closeScanDialog();
    }
  }

  ngOnInit() {
    // First check localStorage for a stored diagnosis ID
    const storedDiagnosisId = localStorage.getItem('currentDiagnosisId');
    if (storedDiagnosisId) {
      this.loadDiagnosis(storedDiagnosisId, false);
    }

    // Then subscribe to route changes
    this.routeSubscription = this.route.paramMap.subscribe(async (params) => {
      const newScanId = params.get('scanId');
      if (newScanId && newScanId !== this.scanId) {
        this.scanId = newScanId;
        this.isReceivedDiagnosis = params.get('type') === 'received';
        await this.loadDiagnosis(this.scanId, this.isReceivedDiagnosis);
      }
    });
  }

  ngOnDestroy() {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }

  private async loadDiagnosis(diagnosisId: string, isReceived: boolean) {
    this.isLoading = true;
    try {
      const collectionPath = isReceived ? 
        `doctors/${localStorage.getItem('uid')}/received_diagnoses` : 
        'diagnosisHistory';
        
      const scanRef = doc(this.firestore, collectionPath, diagnosisId);
      const snapshot = await getDoc(scanRef);

      if (snapshot.exists()) {
        const data = snapshot.data();
        this.scanImageUrl = data?.['result']?.imageUrl ?? null;
        this.diagnosisImageUrl = this.scanImageUrl;
        
        if (!this.diagnosisImageUrl) {
          this.toastr.warning('No scan image available for this diagnosis.');
        }
      } else {
        this.toastr.warning('No diagnosis found.');
      }
    } catch (error) {
      console.error('Error loading scan:', error);
      this.toastr.error('Failed to load scan image.');
    } finally {
      this.isLoading = false;
    }
  }

  openScanDialog() {
    if (this.scanImageUrl) {
      this.showScanDialog = true;
      this.zoomLevel = 1;
      this.rotationAngle = 0;
      document.body.style.overflow = 'hidden';
    } else {
      this.toastr.warning('No scan image available.');
    }
  }

  closeScanDialog() {
    this.showScanDialog = false;
    document.body.style.overflow = '';
  }

  zoomIn() {
    this.zoomLevel = Math.min(this.zoomLevel + 0.25, 3);
  }

  zoomOut() {
    this.zoomLevel = Math.max(this.zoomLevel - 0.25, 0.5);
  }

  resetZoom() {
    this.zoomLevel = 1;
  }

  rotateImage() {
    this.rotationAngle = (this.rotationAngle + 90) % 360;
  }

  downloadImage() {
    if (!this.diagnosisImageUrl) {
      this.toastr.warning('No image available to download.');
      return;
    }

    const link = document.createElement('a');
    link.href = this.diagnosisImageUrl;
    link.download = `medical-scan-${new Date().toISOString().slice(0,10)}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.toastr.success('Download started');
  }

  goBack() {
    // Clear the stored diagnosis ID when going back
    localStorage.removeItem('currentDiagnosisId');
    this.router.navigate(['/diagnosisResult', this.scanId]);
  }
}