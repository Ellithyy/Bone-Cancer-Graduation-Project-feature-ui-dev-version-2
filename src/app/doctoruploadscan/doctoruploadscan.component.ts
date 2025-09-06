import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RandomForestService } from '../random-forest.service';
import { DiagnosisService } from '../diagnosis.service';

@Component({
  selector: 'app-doctor-upload-scan',
  standalone: true,
  imports: [FormsModule, CommonModule],
  
  templateUrl: './doctoruploadscan.component.html',
  styleUrls: ['./doctoruploadscan.component.scss']
})
export class DoctorUploadScanComponent {
  patientName: string = '';
  doctorNote: string = '';

  patientAge: string = '';
  patientPhone: string = '';
  scanNotes: string = '';
  selectedFile: File | null = null;
  previewUrl: string | ArrayBuffer | null = null;
  isSubmitting: boolean = false;
  isLoading = false;
  errorMessage: string | null = null;
  result: any = null;
  uploadProgress: number = 0;
  error: string | null = null;
  analysisResult: any = null;
  history: any;

  constructor(
    private rfService: RandomForestService,
    private diagnosisService: DiagnosisService
  ) {}

  handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      console.log('File selected:', this.selectedFile.name);
    } else {
      this.selectedFile = null;
    }
  }

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.errorMessage = null;
      this.result = null;
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result;
      };
      reader.readAsDataURL(file);

      console.log('📂 File selected:', this.selectedFile);
    }
  }

  handleUploadAndAnalyze(): void {
    if (!this.selectedFile) return;

    this.isLoading = true;
    this.uploadProgress = 0;
    this.error = null;
    this.analysisResult = null;

    // Simulate upload
    const interval = setInterval(() => {
      if (this.uploadProgress >= 100) {
        clearInterval(interval);
        this.isLoading = false;
        return;
      }
      this.uploadProgress += 10;
    }, 100);
  }

  async handleSubmit(): Promise<void> {
    if (!this.selectedFile || !this.patientName || !this.patientAge) {
      alert('Please fill in patient name, age, and select a scan file.');
      return;
    }
    this.isSubmitting = true;
    console.log('Submitting scan for analysis...');
    console.log('Patient Name:', this.patientName);
    console.log('Patient Age:', this.patientAge);
    console.log('Patient Phone:', this.patientPhone);
    console.log('Scan Notes:', this.scanNotes);
    console.log('File:', this.selectedFile.name, this.selectedFile.size, this.selectedFile.type);

    // محاكاة تأخير الشبكة
    await new Promise(resolve => setTimeout(resolve, 1500));
    alert('Scan submitted successfully (simulated).');
    this.isSubmitting = false;
  }

  onSubmit(): void {
    if (!this.selectedFile) {
      this.errorMessage = 'Please select an image first';
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    console.log('📤 Uploading image to AI server...');

    this.rfService.predictCancer(this.selectedFile).subscribe({
      next: async (response: any) => {
        this.result = response;
        this.isLoading = false;

        console.log('✅ Got response from server:', response);

        try {
          console.log('🛠 Trying to add diagnosis to Firebase...');
          const predictionLabel = response?.prediction_label || 'Unknown Result';
          await this.diagnosisService.addDiagnosis(predictionLabel, null, 'successfull');
          console.log('✅ Diagnosis saved successfully to Firebase with status successfull!');
        } catch (error: any) {
          console.error('❌ Error saving diagnosis to Firebase:', error);
        }
      },
      error: async (error: any) => {
        console.error('❌ Error uploading or processing file:', error);
        this.errorMessage = error.message || 'Failed to analyze image';
        this.isLoading = false;

        try {
          console.log('🛠 Saving declined diagnosis to Firebase...');
          await this.diagnosisService.addDiagnosis('Error Diagnosis', null, 'decline');
          console.log('✅ Declined diagnosis saved successfully to Firebase!');
        } catch (e) {
          console.error('❌ Error saving declined diagnosis to Firebase:', e);
        }
      }
    });
  }

  getResultClass(): string {
    if (!this.result) return '';
    return this.result.prediction === 1 ? 'malignant' : 'benign';
  }
}