import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, ChevronLeft, ChevronRight } from 'lucide-angular';

interface CarouselSlide {
  image: string;
  title: string;
  description: string;
  doctor: string;
  specialty: string;
}

@Component({
  selector: 'app-carousel',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './carousel.component.html',
  styleUrls: ['./carousel.component.scss']
})
export class CarouselComponent {
  @Input() slides: CarouselSlide[] = [
    {
      image: 'https://images.pexels.com/photos/4021775/pexels-photo-4021775.jpeg',
      title: 'Early Detection Saves Lives',
      description: 'Our AI-powered system helps identify potential bone cancer indicators with remarkable accuracy.',
      doctor: 'Dr. Sarah Chen',
      specialty: 'Oncology Specialist'
    },
    {
      image: 'https://images.pexels.com/photos/4225880/pexels-photo-4225880.jpeg',
      title: 'Advanced Diagnostic Technology',
      description: 'Using state-of-the-art AI algorithms to analyze medical imaging with precision.',
      doctor: 'Dr. Michael Roberts',
      specialty: 'Radiologist'
    },
    {
      image: 'https://images.pexels.com/photos/4226256/pexels-photo-4226256.jpeg',
      title: 'Comprehensive Care Approach',
      description: 'We combine AI diagnostics with expert medical consultation for optimal patient care.',
      doctor: 'Dr. Emily Thompson',
      specialty: 'Orthopedic Oncologist'
    }
  ];

  currentSlide = 0;
  ChevronLeft = ChevronLeft;
  ChevronRight = ChevronRight;
chevronRightIcon: any;

  constructor() {
    setInterval(() => this.nextSlide(), 5000); // Auto-advance every 5 seconds
  }

  previousSlide() {
    this.currentSlide = this.currentSlide === 0 
      ? this.slides.length - 1 
      : this.currentSlide - 1;
  }

  nextSlide() {
    this.currentSlide = this.currentSlide === this.slides.length - 1 
      ? 0 
      : this.currentSlide + 1;
  }

  goToSlide(index: number) {
    this.currentSlide = index;
  }
}