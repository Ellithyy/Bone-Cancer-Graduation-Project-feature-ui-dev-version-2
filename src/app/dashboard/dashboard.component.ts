import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../user.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  userData: any = {};
  isOnline = false;
  isLoading = true;
  totalReports = 0;
  accountCreationDate = 'N/A';

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    // Simulate API call with delay
    setTimeout(() => {
      this.userService.userData$.subscribe({
        next: (data) => {
          this.userData = data;
          this.processUserData();
          this.isLoading = false;
          this.checkConnectionStatus();
        },
        error: (err) => {
          console.error('Failed to load user data:', err);
          this.isLoading = false;
        }
      });
    }, 1200);
  }

  private processUserData(): void {
    // Set stats data
    this.totalReports = this.userData.reportsCount || 0;
    
    // Format creation date
    if (this.userData.createdAt) {
      this.accountCreationDate = this.formatDate(
        this.userData.createdAt?.toDate?.() || new Date(this.userData.createdAt)
      );
    }
  }

  private checkConnectionStatus(): void {
    // Simulate network status check
    this.isOnline = navigator.onLine;
    
    // Listen for network changes
    window.addEventListener('online', () => this.isOnline = true);
    window.addEventListener('offline', () => this.isOnline = false);
  }

  private calculateAge(birthdate: string): number {
    if (!birthdate) return 0;
    
    const birthDate = new Date(birthdate);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  private formatDate(dateInput: string | Date): string {
    const date = new Date(dateInput);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  }

  // Stub methods for template interactions
  openAvatarEditor(): void {
    console.log('Avatar editor would open here');
    // In a real app, this would open a dialog
  }

  viewReports(): void {
    console.log('Would navigate to reports view');
    // In a real app, this would navigate to reports
  }

  viewAccountDetails(): void {
    console.log('Would navigate to account details');
    // In a real app, this would navigate to account
  }

  // Getters with fallback values
  get userName(): string {
    return this.userData?.name || 'User';
  }

  get userEmail(): string {
    return this.userData?.email || 'Not provided';
  }

  get userBirthdate(): string {
    if (!this.userData?.birthdate) return 'Not provided';
    const age = this.calculateAge(this.userData.birthdate);
    return `${age} years`;
  }

  get userMobile(): string {
    return this.userData?.mobile || 'Not provided';
  }

  get userProfileImage(): string {
    return this.userData?.profileImage || 'https://i.pravatar.cc/150?img=3';
  }

  get userRelativePhone(): string {
    return this.userData?.relativeNumber || 'Not provided';
  }
}