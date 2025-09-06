import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router , RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UserService } from './../user.service';
import { logoutUser } from '../firebase';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-navbar',
  imports : [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit {
  showUserMenu: boolean = false; // Add this property to manage the user menu visibility
  showProfileDropdown: boolean = false; // Add this property to fix template error
  profileImageUrl: string | null = null;
  showMobileMenu: boolean = false;
  private destroy$ = new Subject<void>();
  showNotifications = false;
  // User Data
  isLoggedIn = false;
  userName = '';
  
  userType: string | null = null;

  private firestore = inject(Firestore);
  private auth = inject(Auth);

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  

  toggleShowProfileDropdown(): void {
    this.showProfileDropdown = !this.showProfileDropdown;
  }

notifications = [
{ message: 'New diagnosis result available.', read: false },
{ message: 'Doctor has reviewed your report.', read: false },
{ message: 'Health tips for cancer care published.', read: false }
];


toggleMobileMenu() {
  this.showMobileMenu = !this.showMobileMenu;
  // Close other dropdowns when mobile menu opens
  if (this.showMobileMenu) {
    this.showNotifications = false;
    this.showProfileDropdown = false;
  }
}

onNavigate() {
  this.showMobileMenu = false;
}

private handleUserUpdate(user: any): void {
    if (user) {
      this.isLoggedIn = true;
      this.userName = user.name || 'User';
      this.profileImageUrl = user.profileImage || null;
      this.userType = user.userType?.toLowerCase() || null;
      
      console.log('User updated:', {
        name: this.userName,
        type: this.userType,
        image: this.profileImageUrl
      });
    } else {
      this.isLoggedIn = false;
      this.userName = '';
      this.profileImageUrl = null;
      this.userType = null;
    }
  }


get unreadCount(): number {
return this.notifications.filter(n => !n.read).length;
}

toggleNotifications() {
this.showNotifications = !this.showNotifications;
}

markAsRead(index: number) {
this.notifications[index].read = true;
}

removeNotification(index: number) {
this.notifications.splice(index, 1);
}
  



  _Router = inject(Router);
  _ToastrService = inject(ToastrService);
  loggedUserName: string = '';
 

  isDropdownOpen: boolean = false;

  get isHomePage(): boolean {
    const url = this._Router.url;
    console.log('Current URL:', url);
    const isHome = url.startsWith('/') && (url === '/' || url.startsWith('/home'));
    console.log('isHomePage:', isHome);
    return isHome;
  }
  
  

  userData: any;

  private _normalizedUserType: string | null = null;

 get normalizedUserType(): string | null {
  if (this._normalizedUserType !== null) {
    return this._normalizedUserType;
  }

  if (!this.userData?.userType) {
    console.warn('normalizedUserType: userType is missing or null');
    return null;
  }

  const type = this.userData.userType;
  this._normalizedUserType = type.toLowerCase();
  console.log('normalizedUserType computed:', this._normalizedUserType);
  return this._normalizedUserType;
}

  constructor(private userService: UserService,private router: Router,
    private toastr: ToastrService,
    
    ) {
    this.userService.userData$.subscribe((data) => {
      console.log('UserService userData$ emitted:', data);
      this.userData = data;
      this.isLoggedIn = !!data;
      this.userName = data?.name || 'User';
      console.log('isLoggedIn:', this.isLoggedIn);
      console.log('normalizedUserType:', this.normalizedUserType);
    });
  }

  get isLoginPage(): boolean {
    return this._Router.url === '/login';
  }

 ngOnInit(): void {
    // Subscribe to user data changes
    this.userService.userData$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.handleUserUpdate(user);
      });

    // Additional auth state listener for immediate updates
    onAuthStateChanged(this.auth, (user) => {
      if (!user) {
        this.isLoggedIn = false;
        this.userName = '';
        this.profileImageUrl = null;
        this.userType = null;
      }
    });
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  logout() {
    logoutUser(this._Router, this._ToastrService);
  }

  profile() {
    this._Router.navigate(['/profile']);
  }

   ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
}