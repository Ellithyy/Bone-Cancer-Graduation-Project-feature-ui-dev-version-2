// import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { DiagnosisService } from '../diagnosis.service'; // ظبط المسار لو مختلف
// import { collection, addDoc, getFirestore, serverTimestamp } from 'firebase/firestore';
// import { firebaseApp } from '../firebase'; // غير المسار لو firebase.ts في مكان تاني



// interface FileMap {
//   [key: string]: File;
// }

// @Component({
//   selector: 'app-start-diagnosis',
//   templateUrl: './start-diagnosis.component.html',
//   styleUrls: ['./start-diagnosis.component.scss']
// })
// export class StartDiagnosisComponent {
 
// //   selectedFile: File | null = null;
// //   result: string = '';
// //   loading = false;

//   constructor(private http: HttpClient, private diagnosisService: DiagnosisService) {}




//   ngOnInit(): void {
//     this.testAddDiagnosis();
//   }

//   async testAddDiagnosis() {
//     const db = getFirestore(firebaseApp);
  
//     try {
//       const diagnosisData = {
//         userId: "testUser123", // ممكن تغيره لـ uid حقيقي لو عندك
//         result: "Test diagnosis result",
//         imageUrl: null,
//         date: serverTimestamp(),
//         status: 'pending',
//       };
  
//       const docRef = await addDoc(collection(db, 'diagnosisHistory'), diagnosisData);
//       console.log('✅ Diagnosis added successfully with ID:', docRef.id);
//     } catch (error) {
//       console.error('❌ Error adding diagnosis:', error);
//     }
//   }
  

//   onFileChange(event: Event): void {
//     const target = event.target as HTMLInputElement;
//     this.selectedFile = (target.files as FileList)[0];
//     console.log('📂 File selected:', this.selectedFile);
//   }
  

//   uploadImage(): void {
//     if (!this.selectedFile) {
//       console.error('❗ No file selected');
//       return;
//     }
  
//     const formData = new FormData();
//     formData.append('image', this.selectedFile); // ← لازم يكون 'image'
  
//     this.loading = true;
//     this.result = '';
  
//     console.log('📤 Uploading image to AI server...');
//     console.log('🧾 Image going to server:', this.selectedFile);
  
//     this.http.post<any>('http://127.0.0.1:5000/predict', formData)
//       .subscribe({
//         next: async (res) => {
//           console.log('✅ Got response from server:', res);
  
//           if (!res || !res.prediction_label) {
//             console.error('❌ Invalid response from AI server:', res);
//             this.loading = false;
//             return;
//           }
  
//           this.result = res.prediction_label; // زي "Malignant" أو "Benign"
//           this.loading = false;
  
//           try {
//             console.log('🛠️ Trying to add diagnosis to Firebase...');
//             console.log('👤 Current user:', this.diagnosisService['auth'].currentUser);
//             await this.diagnosisService.addDiagnosis(this.result, null);
//             console.log('✅ Diagnosis saved successfully to Firebase!');
//           } catch (error) {
//             console.error('❌ Error saving diagnosis to Firebase:', error);
//           }
//         },
//         error: (err) => {
//           console.error('❌ Error uploading or processing file:', err);
//           this.result = 'Error uploading or processing file';
//           this.loading = false;
//         }
//       });
//   }
  
  
  
  

// }
