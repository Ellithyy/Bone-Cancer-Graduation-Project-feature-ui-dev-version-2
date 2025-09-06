import { Component, inject, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { auth, db, storage } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { UserService } from '../user.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { Firestore , getDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { HttpClient } from '@angular/common/http';
import { LoaderComponent } from '../loader/loader.component'; 

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, LoaderComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent {
  @ViewChild('fileInput') fileInput!: ElementRef;
  
  profileForm!: FormGroup;
  uid: string = '';
  isLoading: boolean = false;
  profilePhotoUrl: string | null = null;
  isUploading: boolean = false;
  uploadProgress: number = 0;
  uploadError: string | null = null;
  selectedFile: File | null = null;
  imageUrl: string | null = null;
  showImage: boolean = true; // المتغير الجديد
  uploadedImageUrl: string | null = null;
  
  private toastr = inject(ToastrService);
  private auth = inject(Auth);
 private firestore = inject(Firestore);
  

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.initializeForm();
    this.loadUserData();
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

  private initializeForm(): void {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern(/^[0-9\+\-\s]+$/)]],
      relativeNumber: ['', [Validators.required, Validators.pattern(/^[0-9\+\-\s]+$/)]]
    });
  }

  private loadUserData(): void {
    this.userService.userData$.subscribe({
      next: (data) => {
        if (data) {
          this.uid = data.uid;
          this.profilePhotoUrl = data.photoURL || null;
          this.profileForm.patchValue({
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            email: data.email || '',
            mobile: data.mobile || '',
            relativeNumber: data.relativeNumber || ''
          });
        }
      },
      error: (err) => {
        console.error('Error loading user data:', err);
        this.toastr.error('Failed to load profile data');
      }
    });
  }

  triggerFileInput(): void {
    this.fileInput.nativeElement.click();
  }

  async onFileSelected(event: Event): Promise<void> {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  // Validate file type
  if (!file.type.startsWith('image/')) {
    this.uploadError = 'Please select an image file';
    return;
  }

  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    this.uploadError = 'Image size should be less than 5MB';
    return;
  }

  this.selectedFile = file; // ✅ دي كانت ناقصة
  this.uploadError = null;
  this.isUploading = false;

  // Optional preview
  const reader = new FileReader();
  reader.onload = () => {
    this.imageUrl = reader.result as string; // تظهر فورًا في الصفحة
  };
  reader.readAsDataURL(file);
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
  async updateProfile() {
    if (this.profileForm.invalid) return;

    this.isLoading = true;
    const updatedData = this.profileForm.value;

    try {
      const userRef = doc(db, 'users', this.uid);
      await updateDoc(userRef, {
        'firstName': updatedData.firstName,
        'lastName': updatedData.lastName,
        'name': `${updatedData.firstName} ${updatedData.lastName}`,
        'email': updatedData.email,
        'mobile': updatedData.mobile,
        'relativeNumber': updatedData.relativeNumber,
        updatedAt: new Date()
      });

      this.toastr.success('Profile updated successfully!');
      this.profileForm.markAsPristine();
    } catch (error) {
      console.error('Error updating profile:', error);
      this.toastr.error('Failed to update profile. Please try again.');
    } finally {
      this.isLoading = false;
    }
  }
}