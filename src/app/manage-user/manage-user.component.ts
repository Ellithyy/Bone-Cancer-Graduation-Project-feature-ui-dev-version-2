import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminUserService } from '../admin-user.service';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'patients' | 'doctors';
  isSuspended?: boolean;
}

@Component({
  selector: 'app-manage-users',
  standalone: true,
  templateUrl: './manage-user.component.html',
  styleUrls: ['./manage-user.component.scss'],
  imports: [ CommonModule , FormsModule ]
})
export class ManageUsersComponent implements OnInit {

  allUsers: User[] = [];
  activeTab: 'patients' | 'doctors' = 'patients';
  searchTerm: string = '';
  showDeleteModal: boolean = false;
  selectedUser: User | null = null;

  constructor(private adminUserService: AdminUserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    interface RawUser {
      id: string;
      name: string;
      email: string;
      phone: string;
      userType: 'patient' | 'doctor';
      isSuspended?: boolean;
    }

    this.adminUserService.getUsersByType('patient').subscribe((patientsData) => {
      const patients: RawUser[] = patientsData.map((doc: any) => ({
        id: doc.id,
        name: doc.name,
        email: doc.email,
        phone: doc.phone,
        userType: doc.userType,
        isSuspended: doc.isSuspended || false,
      }));
      this.adminUserService.getUsersByType('doctor').subscribe((doctorsData) => {
        const doctors: RawUser[] = doctorsData.map((doc: any) => ({
          id: doc.id,
          name: doc.name,
          email: doc.email,
          phone: doc.phone,
          userType: doc.userType,
          isSuspended: doc.isSuspended || false,
        }));
        const all: RawUser[] = [...patients, ...doctors];
        this.allUsers = all.map((u: RawUser): User => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.userType === 'patient' ? 'patients' : 'doctors',
          isSuspended: u.isSuspended || false,
        }));
      });
    });
  }

  setActiveTab(tab: 'patients' | 'doctors'): void {
    this.activeTab = tab;
    this.searchTerm = '';
  }

  getFilteredUsers(): User[] {
    let users = this.allUsers.filter(user => user.role === this.activeTab);
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase().trim();
      users = users.filter(user => 
        user.name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.phone.includes(searchLower)
      );
    }
    return users;
  }

  getPatientCount(): number {
    return this.allUsers.filter(user => user.role === 'patients').length;
  }

  getDoctorCount(): number {
    return this.allUsers.filter(user => user.role === 'doctors').length;
  }

  searchUsers(): void {}

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  confirmDelete(user: User): void {
    this.selectedUser = user;
    this.showDeleteModal = true;
  }

  deleteUser(): void {
    if (this.selectedUser) {
      this.adminUserService.deleteUser(this.selectedUser.id).then(() => {
        this.allUsers = this.allUsers.filter(user => user.id !== this.selectedUser!.id);
        this.showDeleteModal = false;
        this.selectedUser = null;
      });
    }
  }

  addNewUser(): void {
    console.log('Add new user');
  }

  editUser(user: User): void {
    console.log('Edit user:', user);
  }

  toggleSuspension(user: User): void {
    const newStatus = !user.isSuspended;
    this.adminUserService.toggleSuspension(user.id, newStatus).then(() => {
      user.isSuspended = newStatus;
    });
  }
}