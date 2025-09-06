import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Firestore, doc, updateDoc , getDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-upload-image',
  imports: [CommonModule],
  templateUrl: './upload-image.component.html',
  styleUrls: ['./upload-image.component.scss']
})
export class UploadImageComponent {
  selectedFile: File | null = null;
  imageUrl: string | null = null;
  showImage: boolean = true; // المتغير الجديد
  uploadedImageUrl: string | null = null;


 
  private firestore = inject(Firestore);
  private auth = inject(Auth);
  private toastr = inject(ToastrService);


  constructor(private http: HttpClient) {}


  ngOnInit(): void {
  this.loadUserProfileImage();
}

async loadUserProfileImage() {
  const currentUser = this.auth.currentUser;
  if (!currentUser) return;

  const userId = currentUser.uid;
  const userDocRef = doc(this.firestore, 'users', userId);
  const userSnap = await getDoc(userDocRef);

  if (userSnap.exists()) {
    const userData = userSnap.data();
    if (userData['profileImage']) {
      this.imageUrl = userData['profileImage'];
      this.showImage = true;
    }
  }
}

 onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
    this.showImage = false;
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



}
