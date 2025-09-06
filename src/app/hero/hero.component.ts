import { Component, ElementRef,AfterViewChecked, AfterViewInit, ViewChild , inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router , RouterModule } from '@angular/router';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule , RouterModule],
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss']
})
export class HeroComponent implements AfterViewChecked  {
  @ViewChild('heroContent') heroContent!: ElementRef;
  _Router = inject(Router);
  hasAnimated = false;
learnHowClicked: any;

 ngAfterViewChecked() {
    if (!this.heroContent || this.hasAnimated) return;

    const elements = this.heroContent.nativeElement.querySelectorAll('.slide-up');
    elements.forEach((el: HTMLElement, index: number) => {
      setTimeout(() => {
        el.classList.add('appear');
      }, index * 200);
    });

    this.hasAnimated = true; // عشان الانيميشن ميشتغلش كل شوية
  }


  StartDiagnosis() {
    this._Router.navigate(['/svm']);
  }
  patients(){
    this._Router.navigate(['/about']);
  }
}
