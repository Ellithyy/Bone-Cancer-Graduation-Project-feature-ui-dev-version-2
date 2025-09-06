import { Component } from '@angular/core';
import { KnnService } from './../knn.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-knn',
  imports : [CommonModule],
  templateUrl: './knn.component.html',
  styleUrls: ['./knn.component.scss']
})
export class KnnComponent {
  selectedFile: File | null = null;
  predictionResult: any = null;
  errorMessage: string | null = null;

  constructor(private knnService: KnnService, private toastr: ToastrService) {}

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];

    if (this.selectedFile) {
      this.errorMessage = null;
      this.toastr.success('Image uploaded successfully!', 'Upload');
    } else {
      this.toastr.error('Failed to upload image', 'Upload');
    }
  }

  onPredict(): void {
    if (!this.selectedFile) {
      this.toastr.error('Please select an image first!', 'Error');
      return;
    }

    this.knnService.predictImage(this.selectedFile).subscribe({
      next: (response) => {
        this.predictionResult = response;
        this.errorMessage = null;
        this.toastr.success('Prediction completed!', 'Success');
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.predictionResult = null;
        this.toastr.error(error.message, 'Prediction Failed');
      }
    });
  }
}
