import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Diagnosis } from '../diagnosis';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-recieveddiagnosisdoctor',
  imports: [CommonModule, FormsModule],
  templateUrl: './recieveddiagnosisdoctor.component.html',
  styleUrls: ['./recieveddiagnosisdoctor.component.scss']
})
export class RecieveddiagnosisdoctorComponent {
  currentYear: number = new Date().getFullYear();

  diagnoses: Diagnosis[] = [
    {
      id: 'DIAG-003',
      patientName: 'Jane Smith',
      patientId: 'PAT54321',
      scanId: 'SCAN98765',
      scanDate: '2025-01-10',
      aiDiagnosis: {
        result: 'Inconclusive',
        cancerType: 'Unknown',
        stage: 'N/A',
        location: 'Left Humerus',
        confidence: 0.65,
        notes: 'Image quality slightly low in distal region.',
      },
      status: 'Pending Review',
      condition: undefined,
      cancerType: undefined,
      cancerStage: undefined,
      cancerLocation: undefined,
      confidence: undefined,
      notes: '',
      suggestedTreatments: []
    },
    {
      id: 'DIAG-004',
      patientName: 'Robert Johnson',
      patientId: 'PAT67890',
      scanId: 'SCAN11223',
      scanDate: '2025-04-28',
      aiDiagnosis: {
        result: 'Positive - Malignant',
        cancerType: 'Chondrosarcoma',
        stage: 'Stage I',
        location: 'Proximal Tibia',
        confidence: 0.88,
        notes: 'Clear lytic lesion observed.',
      },
      status: 'Pending Review',
      condition: undefined,
      cancerType: undefined,
      cancerStage: undefined,
      cancerLocation: undefined,
      confidence: undefined,
      notes: '',
      suggestedTreatments: []
    },
    {
      id: 'DIAG-005',
      patientName: 'Maria Garcia',
      patientId: 'PAT99887',
      scanId: 'SCAN44556',
      scanDate: '2025-04-30',
      aiDiagnosis: {
        result: 'Negative',
        cancerType: 'N/A',
        stage: 'N/A',
        location: 'Right Radius',
        confidence: 0.97,
        notes: 'No suspicious lesions detected.',
      },
      status: 'Pending Review',
      condition: undefined,
      cancerType: undefined,
      cancerStage: undefined,
      cancerLocation: undefined,
      confidence: undefined,
      notes: '',
      suggestedTreatments: []
    },
  ];

  get filteredDiagnoses(): Diagnosis[] {
    return this.diagnoses.filter(d => d.status === 'Pending Review' || d.status === 'Edited');
  }

  editingDiagnosis: Diagnosis | null = null;
  editedResult: string = '';
  editedNotes: string = '';

  constructor(private router: Router) {}


  goBack() {
    this.router.navigate(['../']);
  }

  handleEdit(diagnosis: Diagnosis) {
    this.editingDiagnosis = { ...diagnosis };
    this.editedResult = diagnosis.aiDiagnosis.result;
    this.editedNotes = diagnosis.aiDiagnosis.notes;
  }

  saveEdit() {
    if (!this.editingDiagnosis) return;

    this.diagnoses = this.diagnoses.map(diag =>
      diag.id === this.editingDiagnosis!.id
        ? {
            ...diag,
            aiDiagnosis: {
              ...diag.aiDiagnosis,
              result: this.editedResult,
              notes: this.editedNotes,
            },
            status: 'Edited',
          }
        : diag
    );

    console.log(`Saving edits for Diagnosis ID: ${this.editingDiagnosis.id}`);
    this.editingDiagnosis = null;
  }

  approveDiagnosis(diagnosisId: string) {
    this.diagnoses = this.diagnoses.map(diag =>
      diag.id === diagnosisId ? { ...diag, status: 'Approved' } : diag
    );
    alert(`Diagnosis ${diagnosisId} approved.`);
  }

  closeDialog() {
    this.editingDiagnosis = null;
  }


}
