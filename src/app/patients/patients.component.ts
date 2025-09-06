import { Component, AfterViewInit,
  ElementRef,
  Renderer2,
  ViewChild, } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { getAuth } from 'firebase/auth';
import { doc, getDoc, getFirestore } from 'firebase/firestore';
import { inject } from '@angular/core';

import { OnInit } from '@angular/core';
import {   RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UserService } from './../user.service';
import { logoutUser } from '../firebase';
import {  onAuthStateChanged } from 'firebase/auth';
import { Firestore,  } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { FooterComponent } from "../footer/footer.component";

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FooterComponent],
  templateUrl: './patients.component.html',
  styleUrls: ['./patients.component.scss']
})
export class PatientsComponent implements OnInit {
  @ViewChild('carousel', { static: false }) carouselRef!: ElementRef;
  profileImageUrl: string | null = null;
  private firestore = inject(Firestore);
  isLoggedIn: boolean = false;

  currentSlide = 0;
  intervalId: any;
  // Add this property to the PatientsComponent class
  user: { name: string } | null = null;
  userName: string = ''; // Replace 'Default User' with an appropriate default value or logic
  UserName: string = 'User';

  constructor(private router: Router ,private renderer: Renderer2) {}

  get UserInitials(): string {
    if (!this.UserName) {
      return '';
    }
    const names = this.UserName.trim().split(' ');
    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    } else {
      return (names[0].charAt(0) + names[1].charAt(0)).toUpperCase();
    }
  }

 ngOnInit(): void {
  
  this.getUserNameFromFirestore();
  const auth = getAuth();
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      console.log('✅ User is logged in');
      this.isLoggedIn = true;

      const userRef = doc(this.firestore, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const data = userSnap.data();
        this.userName = data['name'] || user.displayName || 'User';
        this.profileImageUrl = data['profileImage'] || null;
      } else {
        this.userName = user.displayName || 'User';
      }

    } else {
      this.isLoggedIn = false;
      this.userName = 'Guest';
      this.profileImageUrl = null;
      console.log('❌ User is NOT logged in');
    }
  });
}

async getUserNameFromFirestore() {
  const auth = getAuth();
  const db = getFirestore();

  const user = auth.currentUser;

  if (user) {
    const docRef = doc(db, 'users', user.uid); // تأكد أن عندك collection اسمه users
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      this.UserName = docSnap.data()['name'] || 'User';
    } else {
      console.warn('User document not found!');
    }
  } else {
    console.warn('No user is currently logged in');
  }
}


  ngAfterViewInit(): void {
    const carouselEl = this.carouselRef.nativeElement;
    const items = carouselEl.querySelectorAll('[data-carousel-item]');
    const indicators = carouselEl.querySelectorAll(
      '[data-carousel-indicators] button'
    );
    const prevBtn = carouselEl.querySelector('[data-carousel-prev]');
    const nextBtn = carouselEl.querySelector('[data-carousel-next]');

    const showSlide = (index: number) => {
      items.forEach((el: any, i: number) => {
        this.renderer.addClass(el, i === index ? 'block' : 'hidden');
        this.renderer.removeClass(el, i !== index ? 'block' : 'hidden');
      });

      indicators.forEach((btn: any, i: number) => {
        this.renderer.setStyle(
          btn,
          'backgroundColor',
          i === index ? '#9CA3AF' : '#D1D5DB'
        );
      });

      this.currentSlide = index;
    };

    const nextSlide = () => {
      const nextIndex = (this.currentSlide + 1) % items.length;
      showSlide(nextIndex);
    };

    // autoplay every 5 seconds
    this.intervalId = setInterval(nextSlide, 5000);

    // controls
    indicators.forEach((btn: any, i: number) => {
      btn.addEventListener('click', () => showSlide(i));
    });

    prevBtn?.addEventListener('click', () => {
      const prevIndex =
        (this.currentSlide - 1 + items.length) % items.length;
      showSlide(prevIndex);
    });

    nextBtn?.addEventListener('click', () => nextSlide());

    showSlide(this.currentSlide); // init first
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  navigate(path: string): void {
    this.router.navigateByUrl('/' + path);
  }
   features = [
    {
      title: 'Upload Scan',
      description: 'Access and review your medical scans.',
      buttonText: 'Upload Scan',
      path: 'svm',
      icon: '<i class="fas fa-upload"></i>',
      iconColor: '#6875E7'
    },
    {
      title: 'History',
      description: 'Check your medical history and past diagnoses.',
      buttonText: 'View History',
      path: 'patient-history',
      icon: '<i class="fas fa-history"></i>',
      iconColor: '#10B981'
    },
    {
      title: 'Chat with Doctor',
      description: 'Talk directly with your doctor, ask questions, and follow up on your diagnosis.',
      buttonText: 'Start Chat',
      path: 'patientchat',
      icon: '<i class="fas fa-user-md"></i>',
      iconColor: '#EF4444',
      fullWidth: true  // Added this flag for full width
    }
  ];
  currentYear: number = new Date().getFullYear();
}