import { Component, ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  image: string;
}

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './testimonial.component.html',
  styleUrls: ['./testimonial.component.scss']
})
export class TestimonialsComponent implements AfterViewInit {
  @ViewChild('sectionContent') sectionContent!: ElementRef;
  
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

  ngAfterViewInit() {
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

    if (this.sectionContent.nativeElement) {
      observer.observe(this.sectionContent.nativeElement);
    }
  }
  
  prevSlide() {
    if (this.currentSlide > 0) {
      this.currentSlide--;
    }
  }
  
  nextSlide() {
    if (this.currentSlide < this.testimonials.length - 1) {
      this.currentSlide++;
    }
  }
  
  goToSlide(index: number) {
    this.currentSlide = index;
  }
}