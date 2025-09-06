import { Component, ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-why-choose-us',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './whyus.component.html',
  styleUrls: ['./whyus.component.scss']
})
export class WhyChooseUsComponent implements AfterViewInit {
  @ViewChild('sectionContent') sectionContent!: ElementRef;

  ngAfterViewInit() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const elements = entry.target.querySelectorAll('.fade-in');
            elements.forEach((el: Element, index: number) => {
              setTimeout(() => {
                el.classList.add('appear');
              }, index * 150);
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
}