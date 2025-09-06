import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  getAuth,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  getFirestore,
  collection,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  updateDoc,
  arrayRemove
} from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { ToastrService } from 'ngx-toastr';
import { firebaseConfig } from '../firebase'; // Make sure you have this config file

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: any;
  // Add other properties as needed
}

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class NotificationsComponent implements OnInit {
  notifications: Notification[] = [];
  isLoading = true;
  error: string | null = null;
  currentUser: User | null = null;

  constructor(private toastr: ToastrService) {}

  async ngOnInit(): Promise<void> {
    onAuthStateChanged(auth, (user) => {
      this.currentUser = user;
      this.loadNotifications();
    });
  }

  async loadNotifications(): Promise<void> {
    try {
      this.isLoading = true;
      this.error = null;
      
      if (!this.currentUser) {
        this.error = 'User not authenticated';
        this.toastr.error('Please log in to view notifications');
        return;
      }

      const q = query(
        collection(db, 'notifications'),
        where('recipientId', '==', this.currentUser.uid),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      this.notifications = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Notification));

      if (this.notifications.length === 0) {
        this.error = 'No notifications found';
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
      this.error = 'Failed to load notifications';
      this.toastr.error(this.error);
    } finally {
      this.isLoading = false;
    }
  }

  async markAsRead(notification: Notification): Promise<void> {
    try {
      if (!this.currentUser) {
        this.toastr.error('User not authenticated');
        return;
      }

      if (notification.read) return;

      // Update notification in Firestore
      await updateDoc(doc(db, 'notifications', notification.id), {
        read: true
      });

      // Update user's unread notifications array
      await updateDoc(doc(db, 'users', this.currentUser.uid), {
        unreadNotifications: arrayRemove(notification.id)
      });

      // Update local state
      this.notifications = this.notifications.map(n => 
        n.id === notification.id ? { ...n, read: true } : n
      );
      
      this.toastr.success('Notification marked as read');
    } catch (error) {
      console.error('Error marking notification read:', error);
      this.toastr.error('Failed to mark as read');
    }
  }

  formatDate(timestamp: any): string {
    try {
      if (!timestamp) return 'Unknown date';
      
      // Check if timestamp has toDate method (Firestore Timestamp)
      if (typeof timestamp.toDate === 'function') {
        return timestamp.toDate().toLocaleString();
      }
      
      // If it's already a Date object
      if (timestamp instanceof Date) {
        return timestamp.toLocaleString();
      }
      
      return 'Invalid date';
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Unknown date';
    }
  }
}