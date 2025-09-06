import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-about',
  imports: [],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss'
})
export class AboutComponent implements OnInit {
  sections: HTMLElement[] = [];

  constructor(private router: Router) {}

  ngOnInit() {
    // Initialize sections after view init
    setTimeout(() => {
      this.sections = Array.from(document.querySelectorAll('section')) as HTMLElement[];
      this.checkVisibility();
    }, 100);
  }

  @HostListener('window:scroll')
  onScroll() {
    this.checkVisibility();
  }

  private checkVisibility() {
    const triggerBottom = window.innerHeight * 0.8;

    this.sections.forEach(section => {
      const sectionTop = section.getBoundingClientRect().top;

      if (sectionTop < triggerBottom) {
        section.classList.add('visible');
      }
    });
  }

  navigateToPatients() {
    this.router.navigate(['/patients']);
  }
}
