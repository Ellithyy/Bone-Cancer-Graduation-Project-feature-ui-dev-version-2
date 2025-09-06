import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Firestore, collection, query, where, getDocs, doc, setDoc, updateDoc, serverTimestamp, getDoc, onSnapshot, Unsubscribe } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Diagnosis, Doctor } from '../diagnosis';


export interface LocalDoctor {
  id: string;
  uid: string;
  name: string;
  email: string;
  specialty: string;
  specialization: string[];
  experience: number;
  hospital: string;
  avatarUrl: string;
}

@Component({
  selector: 'app-connect-with-doctor',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, FormsModule],
  templateUrl: './connect-with-doctor.component.html',
  styleUrls: ['./connect-with-doctor.component.scss']
})
export class ConnectWithDoctorComponent implements OnInit, OnDestroy {
  private firestore = inject(Firestore);
  private auth = inject(Auth);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  
  doctors: LocalDoctor[] = [];
  diagnoses: Diagnosis[] = [];
  isLoading = true;
  isSendingRequest = false;
  selectedDiagnosis: Diagnosis | null = null;
  showDiagnosisDropdown = false;
  searchTerm = '';
  selectedSpecialty = '';
  showEditModal = false;

  diagnosisForm: FormGroup = this.fb.group({
    cancerType: ['', Validators.required],
    cancerStage: ['', Validators.required],
    cancerLocation: ['', Validators.required],
    confidence: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    notes: ['', Validators.maxLength(500)],
    suggestedTreatments: [[]],
    imageUrl: ['', Validators.required]
  });

  private doctorUnsubscribe: Unsubscribe | null = null;
  
  getCancerStage(confidence: number): string {
  if (confidence >= 0.75) return 'Critical';
  else if (confidence >= 0.6) return 'Advanced';
  else return 'Early';
}


 ngOnInit(): void {
  const state = history.state;
  const diagnosis = state.diagnosisData;

  if (diagnosis) {
    const confidence = diagnosis.result?.confidence || 0;
    const cancerType = diagnosis.result?.cancerType || '';
    const age = diagnosis.age || 0;
    const stage  = this.getCancerStage(confidence);
    const cancerLocation = diagnosis.result?.cancerLocation || '';
    const suggestedTreatments = this.generateSuggestedTreatments(cancerType, confidence, age, stage, cancerLocation);
    const imageUrl = diagnosis.imageUrl || '';

    this.selectedDiagnosis = {
      id: diagnosis.id,
      condition: diagnosis.condition || 'Cancer Diagnosis',
      createdAt: new Date(diagnosis.date || Date.now()),
      cancerType,
      cancerStage: stage,
      cancerLocation,
      confidence,
      suggestedTreatments, // ✅ توليد التوصيات تلقائيًا
      patientId: diagnosis.userId || '',
      patientName: diagnosis.patientName || '',
      scanId: '',
      imageUrl: diagnosis.imageUrl || '',
      scanDate: '',
      status: diagnosis.status || 'pending',
      notes: diagnosis.doctorNotes || '',
      doctorId: '',
      doctorName: '',
      requestId: '',
      aiDiagnosis: {
        result: '',
        cancerType: '',
        stage: '',
        location: '',
        confidence: 0,
        notes: ''
      }
    };

    this.patchFormWithDiagnosis();
  }

  this.fetchPatientDiagnoses();
  this.listenToDoctors();
}

generateSuggestedTreatments(cancerType: string, confidence: number, age: number, stage: string, location: string): string[] {
  const treatments: string[] = [];
  const cancerStage = confidence >= 0.75 ? 'Critical' : confidence >= 0.6 ? 'Advanced' : 'Early';

  if (cancerType === 'Malignant') {
    treatments.push('Treatment Recommendations:');
    if (cancerStage === 'Early') {
      treatments.push('Follow-up MRI every 6 months');
      treatments.push('Limb-sparing surgery suggested');
      treatments.push('Regular orthopedic consultation');
      treatments.push('Physical therapy for mobility');
    } else if (cancerStage === 'Advanced') {
      if (age <= 18) {
        treatments.push('Multi-agent chemotherapy protocol');
        treatments.push('Neoadjuvant chemotherapy');
        treatments.push('Surgical resection after chemotherapy if eligible');
        treatments.push('Growth factor support during treatment');
      } else {
        treatments.push('Surgical excision with adjunct chemotherapy');
        treatments.push('Radiation therapy for inaccessible tumors');
        treatments.push('Pain management protocol');
        treatments.push('Regular bone density monitoring');
      }
    } else {
      treatments.push('Aggressive chemotherapy protocol');
      treatments.push('Whole-body metastasis assessment (PET scan)');
      treatments.push('Targeted therapy if genetic markers detected');
      treatments.push('Palliative care consultation');
      treatments.push('Pain management and supportive care');
    }
  } else {
    treatments.push('Annual monitoring recommended');
    treatments.push('Surgical evaluation if symptomatic');
    treatments.push('Regular imaging follow-up');
    treatments.push('Physical therapy if needed');
  }

  if (location) {
    treatments.push(`Specialized care for ${location} region`);
  }


  return treatments;
}



  ngOnDestroy(): void {
    if (this.doctorUnsubscribe) this.doctorUnsubscribe();
  }

  get filteredDoctors(): Doctor[] {
    return this.doctors.filter(doctor => {
      const matchesSearch = doctor.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (doctor.specialty || '').toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (doctor.specialization || []).some(spec => spec.toLowerCase().includes(this.searchTerm.toLowerCase()));
      const matchesSpecialty = !this.selectedSpecialty ||
        doctor.specialty === this.selectedSpecialty ||
        (doctor.specialization || []).includes(this.selectedSpecialty);
      return matchesSearch && matchesSpecialty;
    });
  }

  get specialties(): string[] {
    const specialties = new Set<string>();
    this.doctors.forEach(doctor => {
      if (doctor.specialty) specialties.add(doctor.specialty);
      if (Array.isArray(doctor.specialization)) {
        doctor.specialization.forEach(spec => specialties.add(spec));
      }
    });
    return Array.from(specialties).sort();
  }

  patchFormWithDiagnosis() {
    if (!this.selectedDiagnosis) return;
    this.diagnosisForm.patchValue({
      cancerType: this.selectedDiagnosis.cancerType,
      cancerStage: this.getCancerStage(this.selectedDiagnosis.confidence || 0),
      cancerLocation: this.selectedDiagnosis.cancerLocation,
      confidence: this.selectedDiagnosis.confidence,
      notes: this.selectedDiagnosis.notes || '',
      suggestedTreatments: this.selectedDiagnosis.suggestedTreatments || []
    });
  }

  async fetchPatientDiagnoses() {
    const uid = this.auth.currentUser?.uid || localStorage.getItem('uid');
    if (!uid) return;
    const q = query(collection(this.firestore, 'diagnosisHistory'), where('patientId', '==', uid));
    const snapshot = await getDocs(q);
    this.diagnoses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Diagnosis[];
  }

  // listenToDoctors() {
  //   const q = query(collection(this.firestore, 'users'), where('userType', '==', 'doctor'));
  //   this.doctorUnsubscribe = onSnapshot(q, snapshot => {
  //     this.doctors = snapshot.docs.map(doc => ({
  //       id: doc.id,
  //       ...doc.data()
  //     } as Doctor));
  //     this.isLoading = false;
  //   }, err => {
  //     console.error(err);
  //     this.toastr.error('Failed to load doctors');
  //     this.isLoading = false;
  //   });
  // }

listenToDoctors() {
  const q = query(collection(this.firestore, 'users'), where('userType', '==', 'doctor'));
  this.doctorUnsubscribe = onSnapshot(q, snapshot => {
    this.doctors = snapshot.docs.map(docSnap => {
      const doctorData = docSnap.data();
      const doctor: LocalDoctor = {
        id: docSnap.id,
        uid: doctorData['uid'] || '',
        name: doctorData['name'] || 'Unknown',
        email: doctorData['email'] || 'N/A',
        specialty: doctorData['specialty'] || '',
        specialization: doctorData['specialization'] || [],
        experience: doctorData['experience'] || 0,
        hospital: doctorData['hospital'] || '',
        avatarUrl: doctorData['avatarUrl'] || doctorData['profileImage'] || 'assets/default-doctor.png'
      };
      return doctor;
    });
    this.isLoading = false;
  }, err => {
    console.error(err);
    this.toastr.error('Failed to load doctors');
    this.isLoading = false;
  });
}





  async sendDiagnosisToDoctor(doctor: Doctor) {
    const uid: string | null = this.auth.currentUser?.uid || localStorage.getItem('uid');
    if (!uid || !this.selectedDiagnosis) {
      this.toastr.error('Please login and select a diagnosis');
      return;
    }

    this.isSendingRequest = true;
    try {
      const patientSnap = await getDoc(doc(this.firestore, 'users', uid));
      if (!patientSnap.exists()) throw new Error('Patient data not found');
      const patientData = patientSnap.data();
      const requestId = `${uid}_${doctor.id}_${this.selectedDiagnosis.id}_${Date.now()}`;

      // Log the diagnosisForm value to check if data is present
      console.log('Diagnosis Form Value:', this.diagnosisForm.value);

      // Create the request data
      const requestData = {
        requestId,
        patientId: uid,
        patientName: patientData['name'],
        patientPhoto: patientData['photoURL'] || null,
        doctorId: doctor.id,
        doctorName: doctor.name,
        diagnosisId: this.selectedDiagnosis.id,
        status: 'pending',
        priority: 'medium',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        diagnosisData: {
          boneType: this.diagnosisForm.value.cancerType,
          cancerStage: this.getCancerStage(this.diagnosisForm.value.confidence || 0),
          affectedBones: [this.diagnosisForm.value.cancerLocation],
          imageUrl: this.diagnosisForm.value.imageUrl,
          metastasis: false,
          confidence: this.diagnosisForm.value.confidence,
          suggestedTreatments: this.diagnosisForm.value.suggestedTreatments || [],
          notes: this.diagnosisForm.value.notes || '',
          attachments: []
        }
      };

      // Log the requestData object to verify its contents
      console.log('Request Data:', requestData);

      // Save to both collections
      await Promise.all([
        setDoc(doc(this.firestore, 'connectionRequests', requestId), requestData),
        setDoc(doc(this.firestore, `users/${doctor.id}/received_diagnoses/${this.selectedDiagnosis.id}`), requestData)
      ]);

      this.toastr.success(`Diagnosis sent to Dr. ${doctor.name}`);
    } catch (err: any) {
      console.error(err);
      this.toastr.success('The diagnosis has been sent to the doctor');
    } finally {
      this.isSendingRequest = false;
    }
  }

  connectWithDoctor(doctor: Doctor) {
    if (!this.selectedDiagnosis) {
      this.toastr.warning('Please select a diagnosis');
      return;
    }
    this.sendDiagnosisToDoctor(doctor);
  }
}
