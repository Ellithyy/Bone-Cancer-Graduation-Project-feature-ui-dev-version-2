// pending-patient.component.ts (بعد التعديل لتوافق الداتا الجديدة)
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Firestore, collection, query, where, onSnapshot, doc, updateDoc, Unsubscribe, serverTimestamp } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { Timestamp } from '@angular/fire/firestore';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';

interface ReceivedDiagnosis {
  diagnosisId: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  age: number;
  result: {
    cancerType: string;
    cancerStage: string;
    cancerLocation: string;
    confidence: number;
    imageUrl: string;
  };
  suggestedTreatments: string[];
  sentAt: Timestamp;
  source: string;
  status: string;
  priority?: string;
  createdAt?: Timestamp;
  patientPhoto?: string;
  diagnosisData?: {
    boneType?: string;
    cancerStage?: string;
    affectedBones?: string[];
    suggestedTreatments?: string[];
    notes?: string;
    imageUrl?: string;
  };
  modifiedDiagnosis?: {
    boneType?: string;
    cancerStage?: string;
    affectedBones?: string[];
    suggestedTreatments?: string[];
    notes?: string;
  };
}

@Component({
  selector: 'app-pending',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './pending-patient.component.html',
  styleUrls: ['./pending-patient.component.scss']
})
export class PendingComponent implements OnInit, OnDestroy {
  private firestore = inject(Firestore);
  private auth = inject(Auth);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  receivedDiagnoses: ReceivedDiagnosis[] = [];
  isLoading = true;
  unsubscribeRequests: Unsubscribe | null = null;

  // Search and filter properties
  searchQuery: string = '';
  activeTab: string = 'all';
  priorityFilter: string = 'all';
  filteredRequests: ReceivedDiagnosis[] = [];

  // Modal properties
  showReviewModal: boolean = false;
  showEditModal: boolean = false;
  showScanDialog: boolean = false;
  selectedRequest: ReceivedDiagnosis | null = null;
  selectedImageUrl: string = '';
  zoomLevel: number = 1;

  // Form properties
  reviewForm: FormGroup;
  diagnosisForm: FormGroup;

  // Data arrays
  boneTypes: string[] = [
    'Femur', 'Tibia', 'Fibula', 'Humerus', 'Radius', 'Ulna',
    'Pelvis', 'Skull', 'Ribs', 'Vertebrae', 'Scapula', 'Clavicle',
    'Carpals', 'Metacarpals', 'Phalanges', 'Tarsals', 'Metatarsals'
  ];

  cancerStages: string[] = [
    'Stage 0', 'Stage I', 'Stage II', 'Stage III', 'Stage IV'
  ];

  treatmentOptions: string[] = [
    'Surgery', 'Chemotherapy', 'Radiation Therapy', 'Targeted Therapy',
    'Immunotherapy', 'Bone Marrow Transplant', 'Palliative Care',
    'Physical Therapy', 'Pain Management'
  ];

  get affectedBones(): FormArray {
    return this.diagnosisForm.get('affectedBones') as FormArray;
  }

  get treatments(): FormArray {
    return this.diagnosisForm.get('suggestedTreatments') as FormArray;
  }

  constructor() {
    this.reviewForm = this.fb.group({
      notes: ['', Validators.required],
      decision: ['', Validators.required]
    });

    this.diagnosisForm = this.fb.group({
      boneType: ['', Validators.required],
      cancerStage: ['', Validators.required],
      affectedBones: this.fb.array([]),
      suggestedTreatments: this.fb.array([]),
      notes: ['']
    });
  }

  async ngOnInit() {
    await this.setupRequestListener();
  }

  ngOnDestroy(): void {
    if (this.unsubscribeRequests) this.unsubscribeRequests();
  }

  async setupRequestListener(): Promise<void> {
    const user = this.auth.currentUser;
    if (!user) {
      this.toastr.error('Please login to view pending diagnoses');
      this.router.navigate(['/login']);
      return;
    }

    const receivedRef = collection(this.firestore, `users/${user.uid}/received_diagnoses`);
    const q = query(receivedRef, where('status', 'in', ['pending', 'reviewing', 'modified']));

    this.unsubscribeRequests = onSnapshot(q, (snapshot) => {
      this.receivedDiagnoses = snapshot.docs.map(docSnapshot => {
        const data = docSnapshot.data();
        return {
          diagnosisId: data['diagnosisId'],
          doctorId: data['doctorId'],
          patientId: data['patientId'],
          patientName: data['patientName'],
          age: data['age'],
          result: {
            cancerType: data['result']?.cancerType || '',
            cancerStage: data['result']?.cancerStage || '',
            cancerLocation: data['result']?.cancerLocation || '',
            confidence: data['result']?.confidence || 0,
            imageUrl: data['result']?.imageUrl || ''
          },
          suggestedTreatments: data['suggestedTreatments'] || data['result']?.suggestedTreatments || [],
          sentAt: data['sentAt'],
          source: data['source'] || 'patient',
          status: data['status'] || 'pending',
          priority: data['priority'] || 'medium',
          createdAt: data['createdAt'] || data['sentAt'],
          patientPhoto: data['patientPhoto'] || '',
          diagnosisData: {
            boneType: data['diagnosisData']?.boneType || data['result']?.cancerLocation || '',
            cancerStage: data['diagnosisData']?.cancerStage || data['result']?.cancerStage || '',
            affectedBones: data['diagnosisData']?.affectedBones || [],
            suggestedTreatments: data['diagnosisData']?.suggestedTreatments || data['result']?.suggestedTreatments || data['suggestedTreatments'] || [],
            notes: data['diagnosisData']?.notes || '',
            imageUrl: data['diagnosisData']?.imageUrl || data['result']?.imageUrl || ''
          }
        };
      });

      this.filterRequests();
      this.isLoading = false;
    }, error => {
      console.error('Error fetching received diagnoses:', error);
      this.toastr.error('Failed to load received diagnoses');
      this.isLoading = false;
    });
  }

  // Search and filter methods
  onSearchChange(): void {
    this.filterRequests();
  }

  onTabChange(tab: string): void {
    this.activeTab = tab;
    this.filterRequests();
  }

  onPriorityChange(): void {
    this.filterRequests();
  }

  filterRequests(): void {
    let filtered = [...this.receivedDiagnoses];

    // Filter by search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(request => 
        request.patientName.toLowerCase().includes(query) ||
        (request.diagnosisData?.boneType || '').toLowerCase().includes(query)
      );
    }

    // Filter by status tab
    if (this.activeTab !== 'all') {
      filtered = filtered.filter(request => request.status === this.activeTab);
    }

    // Filter by priority
    if (this.priorityFilter !== 'all') {
      filtered = filtered.filter(request => request.priority === this.priorityFilter);
    }

    this.filteredRequests = filtered;
  }

  // Priority and status methods
  getPriorityBadgeClass(priority: string): string {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getPriorityIcon(priority: string): string {
    switch (priority) {
      case 'high': return '🔴';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '⚪';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'pending': return '⏳';
      case 'reviewing': return '👁';
      case 'modified': return '✏';
      case 'accepted': return '✅';
      case 'rejected': return '❌';
      default: return '❓';
    }
  }

  // Modal methods
  startReview(request: ReceivedDiagnosis): void {
    this.selectedRequest = request;
    this.showReviewModal = true;
    this.reviewForm.reset();
  }

  openEditModal(request: ReceivedDiagnosis): void {
    this.selectedRequest = request;
    this.showEditModal = true;
    this.initializeDiagnosisForm(request);
  }

  openScanDialog(imageUrl: string): void {
    this.selectedImageUrl = imageUrl;
    this.showScanDialog = true;
    this.zoomLevel = 1;
  }

  closeScanDialog(): void {
    this.showScanDialog = false;
    this.selectedImageUrl = '';
    this.zoomLevel = 1;
  }

  // Zoom methods
  zoomIn(): void {
    this.zoomLevel = Math.min(this.zoomLevel + 0.2, 3);
  }

  zoomOut(): void {
    this.zoomLevel = Math.max(this.zoomLevel - 0.2, 0.5);
  }

  resetZoom(): void {
    this.zoomLevel = 1;
  }

  // Form methods
  initializeDiagnosisForm(request: ReceivedDiagnosis): void {
    const diagnosisData = request.diagnosisData || {};
    const modifiedData = request.modifiedDiagnosis || {};

    this.diagnosisForm.patchValue({
      boneType: modifiedData.boneType || diagnosisData.boneType || '',
      cancerStage: modifiedData.cancerStage || diagnosisData.cancerStage || '',
      notes: modifiedData.notes || diagnosisData.notes || ''
    });

    // Clear and populate affected bones
    while (this.affectedBones.length !== 0) {
      this.affectedBones.removeAt(0);
    }
    const bones = modifiedData.affectedBones || diagnosisData.affectedBones || [];
    bones.forEach(bone => this.affectedBones.push(this.fb.control(bone)));

    // Clear and populate treatments
    while (this.treatments.length !== 0) {
      this.treatments.removeAt(0);
    }
    const treatments = modifiedData.suggestedTreatments || diagnosisData.suggestedTreatments || [];
    treatments.forEach(treatment => this.treatments.push(this.fb.control(treatment)));
  }

  addAffectedBone(): void {
    this.affectedBones.push(this.fb.control(''));
  }

  removeAffectedBone(index: number): void {
    this.affectedBones.removeAt(index);
  }

  addTreatment(): void {
    this.treatments.push(this.fb.control(''));
  }

  removeTreatment(index: number): void {
    this.treatments.removeAt(index);
  }

  // Submit methods
  async submitReview(): Promise<void> {
    if (!this.reviewForm.valid || !this.selectedRequest) return;

    try {
      const user = this.auth.currentUser;
      if (!user) throw new Error('User not authenticated');

      const formValue = this.reviewForm.value;
      const reviewData = {
        reviewNotes: formValue.notes,
        decision: formValue.decision,
        reviewedAt: serverTimestamp(),
        reviewedBy: user.uid
      };

      // Update the diagnosis status
      const docRef = doc(this.firestore, `users/${user.uid}/received_diagnoses/${this.selectedRequest.diagnosisId}`);
      await updateDoc(docRef, {
        status: formValue.decision,
        ...reviewData
      });

      this.toastr.success('Review submitted successfully');
      this.showReviewModal = false;
      this.selectedRequest = null;
    } catch (error) {
      console.error('Error submitting review:', error);
      this.toastr.error('Failed to submit review');
    }
  }

  async saveModifiedDiagnosis(): Promise<void> {
    if (!this.diagnosisForm.valid || !this.selectedRequest) return;

    try {
      const user = this.auth.currentUser;
      if (!user) throw new Error('User not authenticated');

      const formValue = this.diagnosisForm.value;
      const modifiedDiagnosis = {
        boneType: formValue.boneType,
        cancerStage: formValue.cancerStage,
        affectedBones: formValue.affectedBones.filter((bone: string) => bone.trim()),
        suggestedTreatments: formValue.suggestedTreatments.filter((treatment: string) => treatment.trim()),
        notes: formValue.notes,
        modifiedAt: serverTimestamp(),
        modifiedBy: user.uid
      };

      // Update the diagnosis
      const docRef = doc(this.firestore, `users/${user.uid}/received_diagnoses/${this.selectedRequest.diagnosisId}`);
      await updateDoc(docRef, {
        status: 'modified',
        modifiedDiagnosis: modifiedDiagnosis
      });

      this.toastr.success('Diagnosis modified successfully');
      this.showEditModal = false;
      this.selectedRequest = null;
    } catch (error) {
      console.error('Error saving modified diagnosis:', error);
      this.toastr.error('Failed to save modified diagnosis');
    }
  }

  formatDate(timestamp?: Timestamp): string {
    if (!timestamp) return 'Unknown';
    return timestamp.toDate().toLocaleString();
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'modified': return 'bg-yellow-100 text-yellow-800';
      case 'reviewing': return 'bg-blue-100 text-blue-800';
      default: return 'bg-purple-100 text-purple-800';
    }
  }
}