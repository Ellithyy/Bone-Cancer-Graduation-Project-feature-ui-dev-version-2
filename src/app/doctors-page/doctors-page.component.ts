import { Component, AfterViewInit,
  ElementRef,
  Renderer2,
  ViewChild, } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { getAuth } from 'firebase/auth';
import { doc, getDoc, getFirestore } from 'firebase/firestore';

import { OnInit } from '@angular/core';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule],
templateUrl: './doctors-page.component.html',
  styleUrls: ['./doctors-page.component.scss']
})
export class DoctorspageComponent implements OnInit {
  @ViewChild('carousel', { static: false }) carouselRef!: ElementRef;

  currentSlide = 0;
  intervalId: any;
  // Add this property to the PatientsComponent class
  user: { name: string } | null = null;
  userName: string = ''; // Replace 'Default User' with an appropriate default value or logic
  UserName: string = 'User';

  constructor(private router: Router ,private renderer: Renderer2) {}

 ngOnInit(): void {
  this.getUserNameFromFirestore();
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
      iconColor: '#6875E7',
      fullWidth: true  // Added this flag for full width
    },
    {
      title: 'Pending Patient',
      description: 'Show List of Pending Patients.',
      buttonText: 'Show Patients',
      path: 'pendingpatients',
      icon: '<i class="fas fa-user-md"></i>',
      iconColor: '#F59E0B'  // amber
    },
    {
      title: 'Chat with Patient',
      description: 'Communicate directly with your patient, provide guidance, and track treatment progress.',
      buttonText: 'Open Chat',
      path: 'patientchat',
      icon: '<i class="fas fa-user-injured"></i>',
      iconColor: '#3B82F6'
    }
  ];
  currentYear: number = new Date().getFullYear();
}
