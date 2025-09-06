import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { doc, getDoc, updateDoc, getFirestore } from 'firebase/firestore';
import { db, storage, auth } from './../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { ToastrService } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { getAuth } from '@angular/fire/auth';
import { LoaderComponent } from '../loader/loader.component'; 
import { inject } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

@Component({
  selector: 'app-doctor-profile',
  imports: [FormsModule, CommonModule , LoaderComponent],
  templateUrl: './doctor-profile.component.html',
  styleUrls: ['./doctor-profile.component.scss']
})
export class DoctorProfileComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;
  
  userData: any = {
    name: '',
    email: '',
    mobile: '',
    specialization: '',
    bio: '',
    profileImage: null
  };
  
  selectedFile: File | null = null;
  loading = false;
  previewUrl: string | null = null;
  uploadedImageUrl: string | null = null;
  isUploading: boolean = false;
  uploadProgress: number = 0;
  uploadError: string | null = null;
  imageUrl: string | null = null;
  showImage: boolean = true;
 private firestore = inject(Firestore);
  private auth = inject(Auth);
  constructor(
    private toastr: ToastrService,
    private http: HttpClient
  ) {}

  async ngOnInit() {
    await this.loadUserData();
  }

  async loadUserData(): Promise<void> {
    const auth = getAuth();
    const user = auth.currentUser;
    const firestore = getFirestore();

    if (user) {
      const userDocRef = doc(firestore, 'users', user.uid);
      const snapshot = await getDoc(userDocRef);

      if (snapshot.exists()) {
        const data = snapshot.data();
        this.userData = {
          name: data['name'] || '',
          email: data['email'] || '',
          mobile: data['mobile'] || '',
          specialization: data['specialization'] || '',
          bio: data['bio'] || '',
          profileImage: data['profileImage'] || null
        };
        this.previewUrl = this.userData.profileImage;
        this.uploadedImageUrl = this.userData.profileImage;
      }
    }
  }

  triggerFileInput(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const fileInput = event.target as HTMLInputElement;
    if (fileInput.files && fileInput.files.length > 0) {
      this.selectedFile = fileInput.files[0];

      // Validate file type
      if (!this.selectedFile.type.startsWith('image/')) {
        this.uploadError = 'Please select an image file';
        return;
      }

      // Validate file size (max 5MB)
      if (this.selectedFile.size > 5 * 1024 * 1024) {
        this.uploadError = 'Image size should be less than 5MB';
        return;
      }

      // Preview
      const reader = new FileReader();
      reader.onload = e => this.previewUrl = reader.result as string;
      reader.readAsDataURL(this.selectedFile);
      this.uploadError = null;
    }
  }

 uploadImage(): void {
   if (!this.selectedFile) return;
 
   const cloudName = 'du6o54ldk';
   const uploadPreset = 'dataset';
   const folder = 'scan_images';
   const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
 
   const formData = new FormData();
   formData.append('file', this.selectedFile);
   formData.append('upload_preset', uploadPreset);
   formData.append('folder', folder);
 
   this.http.post<any>(url, formData).subscribe({
     next: async (res) => {
       this.imageUrl = res.secure_url;
       this.uploadedImageUrl = res.secure_url;
       this.showImage = true;
 
       const currentUser = this.auth.currentUser;
 
       if (currentUser) {
         const userId = currentUser.uid;
         const userRef = doc(this.firestore, 'users', userId);
 
         try {
           await updateDoc(userRef, {
             profileImage: res.secure_url,
             avatarUrl: res.secure_url
           });
 
           this.toastr.success('✅ Image uploaded and saved successfully', 'Success');
         } catch (error) {
           console.error('❌ Firestore update failed:', error);
           this.toastr.error('❌ Failed to save image to Firestore', 'Error');
         }
       } else {
         this.toastr.warning('⚠️ You are not logged in', 'No User');
       }
     },
     error: (err) => {
       console.error('❌ Upload failed:', err);
       this.toastr.error('❌ Upload to Cloudinary failed', 'Error');
     }
   });
 }


  async submitProfile(): Promise<void> {
    this.loading = true;
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) throw new Error('User not logged in');

      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        name: this.userData.name,
        mobile: this.userData.mobile,
        specialization: this.userData.specialization,
        bio: this.userData.bio,
        updatedAt: new Date()
      });

      this.toastr.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      this.toastr.error('Failed to update profile. Please try again.');
    } finally {
      this.loading = false;
    }
  }
}
