import { Component, ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-how-it-works',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './howitworks.component.html',
  styleUrls: ['./howitworks.component.scss']
})
export class HowItWorksComponent implements AfterViewInit {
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
}