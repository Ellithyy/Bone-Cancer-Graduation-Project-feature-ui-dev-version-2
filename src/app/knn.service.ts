import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class KnnService {
  private apiUrl = 'http://localhost:5000/predict-knn';
  selectedFile: any;
  errorMessage: string | null = null;
  predictionResult: any;

  constructor(private http: HttpClient) {}

  predictImage(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<any>(this.apiUrl, formData).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    console.error('KNN prediction error:', error);
    return throwError(() => new Error('Error occurred while predicting using KNN model.'));
  }

  onPredict(): void {
    if (this.selectedFile) {
      this.errorMessage = null;
  
      // إنشاء FormData
      const formData = new FormData();
      formData.append('file', this.selectedFile);
  
      // إرسال البيانات عبر POST
      this.http.post<any>(`${this.apiUrl}`, formData).subscribe(
        (response) => {
          this.predictionResult = response;
        },
        (error) => {
          console.error('KNN prediction error: ', error);
          this.errorMessage = 'There was an error during prediction.';
        }
      );
    } else {
      this.errorMessage = 'Please select an image first.';
    }
  }
  
}
