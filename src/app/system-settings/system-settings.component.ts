import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings',
  templateUrl: './system-settings.component.html',
  styleUrls: ['./system-settings.component.scss']
})
export class SystemSettingsComponent {

  constructor(private router: Router) {}

  navigateToCreateAdmin() {
    this.router.navigate(['/create-admin']);
  }

  navigateToChangePassword() {
    this.router.navigate(['/change-password']);
  }

  logout() {
    // Add your logout logic here
    console.log('User logged out');
    // Example: this.authService.logout();
  }
}