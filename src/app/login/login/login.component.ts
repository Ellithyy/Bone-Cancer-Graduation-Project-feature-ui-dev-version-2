// login.component.ts
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from './../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { ToastrService } from 'ngx-toastr';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule , CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  isLoading: boolean = false;
  isErrorMsg: boolean = false;
  errorMessage: string = '';

  signUpform = new FormGroup({
    email: new FormControl(null, [Validators.required, Validators.email]),
    password: new FormControl(null, [
      Validators.required,
      Validators.minLength(6),
    ]),
  });

  constructor(private router: Router, private toastr: ToastrService) {}

 async login() {
  if (this.signUpform.invalid) {
    this.errorMessage = 'Please fill in all required fields correctly.';
    this.isErrorMsg = true;
    return;
  }

 

  const email = this.signUpform.value.email ?? '';
  const password = this.signUpform.value.password ?? '';

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    // جلب بيانات المستخدم من Firestore
    const userDocRef = doc(db, 'users', uid);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      const userData = userDocSnap.data();
      const userType = userData['userType'];

      if (!userType) {
        this.toastr.error('User type not found in DataBase.', 'Error');
        return;
      }

      // ✅ تخزين البيانات في localStoragep
      localStorage.setItem('uid', uid);
      localStorage.setItem('userType', userType);
      localStorage.setItem('userName', userData['name'] || '');

      console.log("✅ LocalStorage set: ", {
        uid,
        userType,
        userName: userData['name'] || ''
      });

      // ✅ التوجيه حسب نوع المستخدم
      if (userType === 'doctor') {
        this.router.navigate(['/doctorhome']);
      } else if (userType === 'patient') {
        this.router.navigate(['/home']);
      } else if (userType === 'admin') {
        this.router.navigate(['/dasboard-admin']);
      } 

      this.toastr.success('Login successful', 'Welcome!');
    } else {
      this.errorMessage = 'User data not found in DataBase.';
      this.isErrorMsg = true;
      this.toastr.error('User data not found in Firestore.');
    }

  } catch (error: any) {
    console.error("🔥 Login error:", error.message);
    this.errorMessage = 'Login failed. Please check your credentials.';
    this.isErrorMsg = true;
    this.toastr.error('Login failed', 'Please check your credentials.');
  }
}

 goToRegisterPage(){
    this.router.navigate(['/register']);
  }

}


// hasal ta8yeer hena 