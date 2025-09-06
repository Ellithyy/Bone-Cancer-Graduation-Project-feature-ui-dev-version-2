import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common';

interface PasswordFormData {
  newPassword: string;
  confirmPassword: string;
}

@Component({
  selector: 'app-change-password',
  standalone: true,
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss'],
  imports: [CommonModule, FormsModule]
})
export class ChangePasswordComponent implements OnInit {

  // Form data
  formData: PasswordFormData = {
    newPassword: '',
    confirmPassword: ''
  };

  // Component state
  isLoading: boolean = false;
  showSuccessMessage: boolean = false;
  errorMessage: string = '';

  constructor(
    private router: Router,
    private location: Location
    // private authService: AuthService // Inject your auth service here
  ) { }

  ngOnInit(): void {
    // Initialize component
  }

  // Go back to previous page
  goBack(): void {
    this.location.back();
  }

  // Check if passwords match
  passwordsMatch(): boolean {
    if (!this.formData.newPassword || !this.formData.confirmPassword) {
      return true; // Don't show error if fields are empty
    }
    return this.formData.newPassword === this.formData.confirmPassword;
  }

  // Check if form can be submitted
  canSubmit(): boolean {
    return (
      this.formData.newPassword.length >= 6 &&
      this.formData.confirmPassword.length >= 6 &&
      this.passwordsMatch() &&
      !this.isLoading
    );
  }

  // Get input field CSS classes based on validation state
  getInputClass(field: any): string {
    const baseClasses = 'w-full px-4 py-4 bg-gray-50 border rounded-2xl focus:outline-none transition-all text-gray-700 placeholder-gray-500';

    if (field.invalid && (field.dirty || field.touched)) {
      return `${baseClasses} border-red-300 focus:ring-2 focus:ring-red-500 focus:border-transparent`;
    } else if (field.valid && field.value) {
      return `${baseClasses} border-green-300 focus:ring-2 focus:ring-green-500 focus:border-transparent`;
    } else {
      return `${baseClasses} border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent`;
    }
  }

  // Get button CSS classes based on state
  getButtonClass(): string {
    if (this.canSubmit()) {
      return 'w-full py-4 rounded-2xl font-semibold text-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95';
    } else {
      return 'w-full py-4 rounded-2xl font-semibold text-lg bg-gray-300 text-gray-500 cursor-not-allowed transition-all';
    }
  }

  // Handle form submission
  async onSubmit(): Promise<void> {
    if (!this.canSubmit()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.showSuccessMessage = false;

    try {
      // Simulate API call - replace with your actual service call
      await this.changePassword(this.formData.newPassword);

      // Show success message
      this.showSuccessMessage = true;

      // Reset form
      this.formData = {
        newPassword: '',
        confirmPassword: ''
      };

      // Redirect after successful password change
      setTimeout(() => {
        this.router.navigate(['/profile']); // Change to your desired route
      }, 2000);

    } catch (error) {
      // Handle error
      this.errorMessage = this.getErrorMessage(error);
    } finally {
      this.isLoading = false;
    }
  }

  // Change password service call
  private async changePassword(newPassword: string): Promise<void> {
    // Replace this with your actual API call
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate success/failure
        const success = Math.random() > 0.2; // 80% success rate for demo

        if (success) {
          resolve();
        } else {
          reject(new Error('Failed to change password. Please try again.'));
        }
      }, 2000);
    });

    // Example of actual service call:
    // return this.authService.changePassword(newPassword).toPromise();
  }

  // Get error message from error object
  private getErrorMessage(error: any): string {
    if (error?.error?.message) {
      return error.error.message;
    } else if (error?.message) {
      return error.message;
    } else {
      return 'An unexpected error occurred. Please try again.';
    }
  }

  // Reset form
  resetForm(): void {
    this.formData = {
      newPassword: '',
      confirmPassword: ''
    };
    this.errorMessage = '';
    this.showSuccessMessage = false;
  }

  // Validate password strength (optional)
  getPasswordStrength(password: string): string {
    if (password.length < 6) return 'weak';
    if (password.length < 8) return 'medium';
    if (this.hasUpperCase(password) && this.hasLowerCase(password) && this.hasNumbers(password) && this.hasSpecialChar(password)) {
      return 'strong';
    }
    return 'medium';
  }

  private hasUpperCase(str: string): boolean {
    return /[A-Z]/.test(str);
  }

  private hasLowerCase(str: string): boolean {
    return /[a-z]/.test(str);
  }

  private hasNumbers(str: string): boolean {
    return /\d/.test(str);
  }

  private hasSpecialChar(str: string): boolean {
    return /[!@#$%^&*(),.?":{}|<>]/.test(str);
  }
}
