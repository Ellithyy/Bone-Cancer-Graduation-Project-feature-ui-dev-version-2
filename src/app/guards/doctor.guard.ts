// doctor.guard.ts
import { CanActivateFn, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { inject } from '@angular/core';

export const doctorGuard: CanActivateFn = (route, state) => {
  const toastr = inject(ToastrService);
  const userType = localStorage.getItem('userType');
  const router = inject(Router);

  console.log("👮‍♂️ doctorGuard - userType:", userType);

  if (userType === 'doctor') {
    return true;
  } else {
    toastr.error('You are not authorized to view this page.', 'Access Denied');
    router.navigate(['/login']);
    return false;
  }
};
