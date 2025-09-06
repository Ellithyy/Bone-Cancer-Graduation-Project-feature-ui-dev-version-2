import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

export const authGuard: CanActivateFn = (route, state) => {
  const toastr = inject(ToastrService);
  const router = inject(Router);
  const userType = localStorage.getItem('userType');

  console.log("👮‍♂️ authGuard - userType:", userType);

  if (userType === 'patient' || userType === 'doctor') {
    return true;
  } else {
    toastr.error('You are not authorized to view this page.', 'Access Denied');
    router.navigate(['/login']);
    return false;
  }
}; 