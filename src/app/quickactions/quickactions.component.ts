import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface QuickAction {
  id: number;
  name: string;
  icon: string;
  bgColor: string;
}

@Component({
  selector: 'app-quickactions',
  imports: [CommonModule],
  templateUrl: './quickactions.component.html',
  styleUrl: './quickactions.component.scss'
})



export class QuickactionsComponent {
  actions: { id:number , name: string; bgColor: string; icon: SafeHtml }[] = [];
  constructor(private sanitizer: DomSanitizer) {
  this.actions= [
    {
      id: 1,
      name: 'Add New Patient',
      icon: 'fas fa-user-plus',
      bgColor: 'var(--color-primary)'
    },
    {
      id: 2,
      name: 'Upload Scan',
      icon: 'fas fa-upload',
      bgColor: 'var(--color-secondary)'
    },
    {
      id: 3,
      name: 'Schedule Follow-Up',
      icon: 'fas fa-calendar-alt' ,
      bgColor: 'var(--color-warning)'
    },
    {
      id: 4,
      name: 'Generate Report',
      icon:'fas fa-file-medical-alt',
      bgColor: 'var(--color-success)'
    }
  ];
  }
}
