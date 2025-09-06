import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DecisionTreeService {
  private apiUrl = 'http://127.0.0.1:5000/predict'; // المسار بتاع API Flask

  constructor(private http: HttpClient) { }
    // دالة لرفع الصورة وطلب التنبؤ
predictImage(file: File): Observable<any> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post<any>('http://127.0.0.1:5000/predict', formData);
}

}
