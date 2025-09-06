import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `<div class="sidebar" [class.collapsed]="isCollapsed">
               <button (click)="toggleSidebar()">Toggle Sidebar</button>
             </div>`
})
export class SidebarComponent {
  isCollapsed = false;
  
  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }
}