// src/app/services/user.service.ts
import { Injectable, OnDestroy } from '@angular/core';
import { auth, db } from './../app/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { BehaviorSubject } from 'rxjs';

interface AppUser {
  uid: string;
  name: string;
  email?: string;
  userType: 'doctor' | 'patient' | 'admin';
  photoURL?: string;
  firstName: string;
  lastName: string;
  mobile: string;
  relativeNumber: string;

}

@Injectable({
  providedIn: 'root',
})
export class UserService implements OnDestroy {
  private userDataSubject = new BehaviorSubject<AppUser | null>(null);
  userData$ = this.userDataSubject.asObservable();
  private snapshotUnsubscribe: Unsubscribe | null = null;

  constructor() {
    this.initUser();
  }

  private initUser() {
    onAuthStateChanged(auth, (user: User | null) => {
      // Clean up previous snapshot listener
      if (this.snapshotUnsubscribe) {
        this.snapshotUnsubscribe();
        this.snapshotUnsubscribe = null;
      }

      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        
        // Set up new snapshot listener with error handling
        this.snapshotUnsubscribe = onSnapshot(
          userDocRef,
          (docSnap) => {
            try {
              if (docSnap.exists()) {
                const userData = docSnap.data() as Omit<AppUser, 'uid'>;
                this.userDataSubject.next({ 
                  uid: user.uid, 
                  ...userData 
                });
              } else {
                console.warn('User document does not exist');
                this.userDataSubject.next(null);
              }
            } catch (error) {
              console.error('Error processing user data:', error);
              this.userDataSubject.next(null);
            }
          },
          (error) => {
            console.error('Error listening to user data:', error);
            this.userDataSubject.next(null);
          }
        );
      } else {
        this.userDataSubject.next(null);
      }
    });
  }


  
  async getCurrentUser(): Promise<AppUser> {
    const user = auth.currentUser;
    if (!user) throw new Error('User not logged in');

    const docRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) throw new Error('No user data found');

    return { 
      uid: user.uid, 
      ...(docSnap.data() as Omit<AppUser, 'uid'>) 
    };
  }

  ngOnDestroy(): void {
    // Clean up snapshot listener when service is destroyed
    if (this.snapshotUnsubscribe) {
      this.snapshotUnsubscribe();
    }
    this.userDataSubject.complete();
  }
}