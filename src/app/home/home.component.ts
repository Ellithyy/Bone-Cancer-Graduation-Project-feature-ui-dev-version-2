import { Component, HostListener, OnInit,ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { FormsModule } from '@angular/forms';
import { CtaComponent } from "../cta/cta.component";
import { FooterComponent } from "../footer/footer.component";
import { HeroComponent } from "../hero/hero.component";
import { HowItWorksComponent } from "../howitworks/howitworks.component";
import { TestimonialsComponent } from "../testimonial/testimonial.component";
import { WhyChooseUsComponent } from "../whyus/whyus.component";


interface Testimonial {
  quote: string;
  author: string;
  role: string;
  image: string;
}

interface FormData {
  name: string;
  email: string;
  organization: string;
  role: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, HeroComponent, HowItWorksComponent, TestimonialsComponent, WhyChooseUsComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  

  ngOnInit(): void {
    
  }
  @ViewChild('sectionContent') sectionContent!: ElementRef;
  
  formData: FormData = {
    name: '',
    email: '',
    organization: '',
    role: ''
  };
  
  roles = [
    { value: 'physician', label: 'Physician' },
    { value: 'radiologist', label: 'Radiologist' },
    { value: 'oncologist', label: 'Oncologist' },
    { value: 'administrator', label: 'Healthcare Administrator' },
    { value: 'technician', label: 'Technician' },
    { value: 'other', label: 'Other' }
  ];

 ngAfterViewInit() {
  setTimeout(() => {
    const elements = document.querySelectorAll('.slide-up');
    elements.forEach((el, index) => {
      const htmlEl = el as HTMLElement;
      setTimeout(() => {
        htmlEl.classList.add('appear');
      }, index * 200);
    });
  }, 100);


  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const elements = entry.target.querySelectorAll('.fade-in');
          elements.forEach((el: Element, index: number) => {
            setTimeout(() => {
              el.classList.add('appear');
            }, index * 200);
          });
        }
      });
    },
    { threshold: 0.1 }
  );

  if (this.sectionContent?.nativeElement) {
    observer.observe(this.sectionContent.nativeElement);
  }
}
  
  onSubmit(event: Event) {
    event.preventDefault();
    console.log('Form submitted:', this.formData);
    // Here you would normally handle the form submission
    // For demo purposes, just clear the form
    this.formData = {
      name: '',
      email: '',
      organization: '',
      role: ''
    };
    
    alert('Thank you for your interest! A representative will contact you shortly.');
  }

 

   
  currentSlide = 0;
  
  testimonials: Testimonial[] = [
    {
      quote: "This AI system has revolutionized how we detect early-stage bone cancer. In our hospital, we've seen a 62% increase in early-stage detection rates since implementation.",
      author: "Dr. Sarah Johnson",
      role: "Chief Radiologist, Mayo Clinic",
      image: "https://images.pexels.com/photos/5452201/pexels-photo-5452201.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
      quote: "The speed and accuracy of BoneScanAI has allowed us to prioritize urgent cases and significantly reduce diagnosis time from weeks to minutes.",
      author: "Dr. Michael Chen",
      role: "Oncologist, Johns Hopkins",
      image: "https://images.pexels.com/photos/5327585/pexels-photo-5327585.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
      quote: "Thanks to early detection with BoneScanAI, my cancer was caught at stage 1. The treatment was less invasive, and my prognosis is excellent.",
      author: "Patricia Reynolds",
      role: "Patient",
      image: "https://images.pexels.com/photos/5793881/pexels-photo-5793881.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    }
  ];  
    
}
