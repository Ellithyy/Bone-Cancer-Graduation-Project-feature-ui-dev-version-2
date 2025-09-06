import { Component, ElementRef, AfterViewInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router , RouterModule } from '@angular/router';


@Component({
  selector: 'app-doctor-hero',
  imports: [CommonModule],
  templateUrl: './doctor-hero.component.html',
  styleUrl: './doctor-hero.component.scss'
})
export class DoctorHeroComponent implements AfterViewInit {
  @ViewChild('heroContent') heroContent!: ElementRef;

    _Router = inject(Router);
    ngAfterViewInit() {
      if (this.heroContent?.nativeElement) {
        const elements = this.heroContent.nativeElement.querySelectorAll('.slide-up');
        elements.forEach((el: HTMLElement, index: number) => {
          setTimeout(() => {
            el.classList.add('appear');
          }, index * 200);
        });
      } else {
        console.warn('heroContent not found or not rendered yet.');
      }
    }
    


  
  patients() {
    this._Router.navigate(['/patients']);
  }
  startdiagnosis() {
    this._Router.navigate(['/svm']);
  }
}