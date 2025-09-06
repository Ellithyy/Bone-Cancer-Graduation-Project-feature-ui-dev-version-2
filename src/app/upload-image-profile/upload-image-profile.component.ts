import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';


@Component({
  selector: 'app-upload-image-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './upload-image-profile.component.html',
  styleUrls: ['./upload-image-profile.component.scss']
})
export class UploadImageProfileComponent {
  profileForm!: FormGroup;
  isLoading = false;
  isSaving = false;
  profileImageUrl: string | null = null;
  selectedFile: File | null = null;
  genderOptions = ['Male', 'Female'];

  constructor(
    private auth: AngularFireAuth,
    private firestore: AngularFirestore,
    private fb: FormBuilder,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      name: ['', Validators.required],
      email: [{ value: '', disabled: true }],
      mobile: [''],
      gender: ['Male']
    });

    this.loadUserData();
  }

  async loadUserData() {
    this.isLoading = true;
    const user = await this.auth.currentUser;
    if (user) {
      const userDoc = await this.firestore.collection('users').doc(user.uid).get().toPromise();
      const userData: any = userDoc?.data();

      this.profileForm.patchValue({
        name: userData?.name || user.displayName || '',
        email: user.email,
        mobile: userData?.mobile || '',
        gender: userData?.gender || 'Male'
      });

      this.profileImageUrl = userData?.profileImage || null;
    }
    this.isLoading = false;
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    if (this.selectedFile) this.uploadToCloudinary();
  }

  uploadToCloudinary() {
    const formData = new FormData();
    formData.append('file', this.selectedFile!);
    formData.append('upload_preset', 'flutter_upload');
    formData.append('folder', 'profile_images');

    this.http.post<any>('https://api.cloudinary.com/v1_1/du6o54ldk/image/upload', formData)
      .subscribe({
        next: (res) => this.profileImageUrl = res.secure_url,
        error: (err) => console.error('❌ Failed to upload image:', err)
      });
  }

  async saveProfile() {
    this.isSaving = true;
    const user = await this.auth.currentUser;
    if (!user) return;

    const { name, mobile, gender } = this.profileForm.getRawValue();

    await this.firestore.collection('users').doc(user.uid).update({
      name: name.trim(),
      mobile: mobile.trim(),
      gender,
      profileImage: this.profileImageUrl,
      updatedAt: new Date()
    });

    if (user.displayName !== name.trim()) {
      await user.updateProfile({ displayName: name.trim() });
    }

    alert('✅ Profile updated successfully');
    this.isSaving = false;
  }

}
