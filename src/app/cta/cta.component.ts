import { Component, ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface FormData {
  name: string;
  email: string;
  organization: string;
  role: string;
}

@Component({
  selector: 'app-cta',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cta.component.html',
  styleUrls: ['./cta.component.scss']
})
export class CtaComponent implements AfterViewInit {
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
}