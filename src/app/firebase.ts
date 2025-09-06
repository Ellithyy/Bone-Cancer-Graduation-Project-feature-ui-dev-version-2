import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  addDoc,
  collection,
  Timestamp,
  arrayRemove,
  writeBatch,
  arrayUnion,
  query,
  where,
  getDocs,
  limit,
  orderBy,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';

import { ConnectionRequest } from './../../src/app/models/connection.model'; // Add this import


import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';
import { ToastrService } from 'ngx-toastr';
import { v4 as uuidv4 } from 'uuid';
import { ScanResult } from './random-forest.service';
import { read } from 'fs';
import { type } from 'os';

// Notification interface
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'diagnosis' | 'connection';
  recipientId: string;
  senderId: string;
  relatedId: string; // diagnosisId or requestId
  read: boolean;
  createdAt: any; // Firestore timestamp
}


// ✅ Firebase Config
export const firebaseConfig = {

  apiKey: "AIzaSyBe-y-ZY8gucpsT8mT_C1AYfGKzlz7zU6E",
  authDomain: "bcds-2025.firebaseapp.com",
  projectId: "bcds-2025",
  storageBucket: "bcds-2025.firebasestorage.app",
  messagingSenderId: "637565273536",
  appId: "1:637565273536:web:71cfaeca19b5f791e23425",
  measurementId: "G-N19S8BF83P"
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const provider = new GoogleAuthProvider();

// ✅ Register User
export async function registerUserInFirebase(user: any, selectedFile: File | null, toastr: ToastrService) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, user.email, user.password);
    const uid = userCredential.user.uid;
    const isDoctor = !!user.medicalCard;

    let photoURL = '';
    if (selectedFile) {
    const fileRef = ref(storage, `profileImages/${uid}/${selectedFile.name}`);
      await uploadBytes(fileRef, selectedFile);
      photoURL = await getDownloadURL(fileRef);
    }

    await setDoc(doc(db, 'users', uid), {
      name: user.name,
      email: user.email,
      gender: user.gender,
      birthdate: user.birthdate,
      mobile: user.mobile,
      userType: isDoctor ? 'doctor' : 'patient',
      medicalCard: isDoctor ? user.medicalCard : null,
      relativeNumber: isDoctor ? null : user.relativeNumber,
      profileImage: photoURL || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    toastr.success('User Registered Successfully!');
  } catch (error) {
    toastr.error('Error: ' + (error as Error).message);
  }
}

// ✅ Login
export async function loginUser(email: string, password: string, toastr: ToastrService, router: any) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    const userDoc = await getDoc(doc(db, 'users', uid));

    if (userDoc.exists()) {
      const data = userDoc.data();
      localStorage.setItem('userType', data['userType']);
      localStorage.setItem('uid', uid);

      router.navigate([data['userType']?.toLowerCase() === 'doctor' ? '/doctordashboard' : '/dashboard']);
      toastr.success(`Welcome back, ${data['name']}!`);
      return userCredential.user;
    } else {
      toastr.error('User data not found.');
      return null;
    }
  } catch (error) {
    toastr.error(`Login error: ${(error as Error).message}`);
    return null;
  }
}

// ✅ Logout
export async function logoutUser(router: any, toastr: ToastrService) {
  try {
    await signOut(auth);
    localStorage.removeItem('uid');
    localStorage.removeItem('userType');
    router.navigate(['/login']);
    toastr.success('Logged out successfully!');
  } catch (error) {
    console.error('Logout error:', error);
    toastr.error(' Logout failed. Please try again.');
  }
}

// ✅ Google Sign-in
export async function signUpWithGoogle(toastr: ToastrService, isDoctor: boolean, router: any) {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    await setDoc(doc(db, 'users', user.uid), {
      name: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
      userType: isDoctor ? 'doctor' : 'patient',
      createdAt: new Date(),
    });

    toastr.success('Signed up successfully with Google!');
    router.navigate(['/home']);
  } catch (error) {
    console.error('Google sign-up error:', error);
    toastr.error('Google sign-in failed.');
  }
}

// ✅ Save Scan Results
export interface addDiagnosisResultForPatient {
  age: number | null;
  sentAt: Timestamp;
  note: string;
  patientName: string;
  phone: string | null;
  result: {
    cancerLocation: string;
    cancerStage: string;
    cancerType: string;
    confidence: number;
  };
  suggestedTreatments: string[];
  source: string;
  status: string;
  userId: string;
}

export interface AddReceivedDiagnosis {
  age: number;
  diagnosisId: string;
  doctorId: string;
  patientId: string;
  patientName: string;

  result: {
    cancerLocation: string;
    cancerStage: string;
    cancerType: string;
    confidence: number;
    suggestedTreatments: string[];
  };

  reviewedAt: Date; // أو Timestamp لو هتستخدم Firebase.Timestamp
  reviewedBy: string;
  sentAt: Date; // أو Timestamp برضو حسب الاستخدام
  source: string;
  status: string;
}



export async function saveScanResults(
  userId: string,
  getPatientData: any,
  scanResult: ScanResult,
  toastr: ToastrService
): Promise<void> {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('User is not authenticated with Firebase');

    if (!getPatientData || !getPatientData.name) {
      throw new Error('Patient data is incomplete. Name is required.');
    }

    const diagnosisData = {
      age: getPatientData.age || null,
      sentAt: Timestamp.now(),
      note: getPatientData.note || 'AI-generated diagnosis from X-ray scan',
      patientName: getPatientData.name,
      phone: getPatientData.mobile || null,
      result: {
        cancerLocation: 'Femur',
        cancerStage: calculateCancerStage(scanResult.confidence),
        cancerType: scanResult.prediction_label,
        confidence: scanResult.confidence,
      },
      suggestedTreatments: getSuggestedTreatments(scanResult),
      source: 'doctor',
      status: 'new',
      userId: userId,
    };

    await addDoc(collection(db, 'received_diagnosis'), diagnosisData);
    toastr.success('Results saved successfully!');
  } catch (error: any) {
    console.error('Error saving scan results:', error);
    toastr.error('Failed to save results: ' + error.message);
  }
}

export async function getPatientData(uid: string): Promise<any> {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
}

function calculateCancerStage(confidence: number): string {
  if (confidence > 0.8) return 'Advanced';
  if (confidence > 0.6) return 'Intermediate';
  return 'Early';
}

function getSuggestedTreatments(result: ScanResult): string[] {
  const base = ['Clinical examination', 'Blood tests'];
  if (result.prediction_label === 'Benign') {
    return [...base, 'Regular monitoring', 'Lifestyle changes'];
  } else {
    return [...base, 'Biopsy', 'MRI Scan', 'Consult oncology'];
  }


  // Add these to your existing firebase.ts file

// Get all connection requests for a user
 async function getUserConnections(userId: string, type: 'requests' | 'pending' | 'active'): Promise<ConnectionRequest[]> {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) return [];
    
    const fieldMap = {
      requests: 'connectionRequests',
      pending: 'pendingConnections',
      active: 'activeConnections'
    };
    
    const field = fieldMap[type];
    return userSnap.data()[field] || [];
  } catch (error) {
    console.error(`Error getting ${type} connections:`, error);
    return [];
  }
}

// Accept connection request
 async function acceptConnectionRequest(requestId: string): Promise<boolean> {
  const batch = writeBatch(db);
  
  try {
    const requestRef = doc(db, 'connections', requestId);
    const requestSnap = await getDoc(requestRef);
    
    if (!requestSnap.exists()) {
      throw new Error('Request not found');
    }
    
    const requestData = requestSnap.data() as ConnectionRequest;
    const { doctorId, patientId } = requestData;
    
    // Update request status
    batch.update(requestRef, { 
      status: 'accepted',
      updatedAt: new Date()
    });
    
    // Add to doctor's active connections
    const doctorRef = doc(db, 'users', doctorId);
    batch.update(doctorRef, {
      activeConnections: arrayUnion(patientId),
      connectionRequests: arrayRemove(requestData)
    });
    
    // Add to patient's active connections
    const patientRef = doc(db, 'users', patientId);
    batch.update(patientRef, {
      activeConnections: arrayUnion(doctorId),
      pendingConnections: arrayRemove(requestData)
    });
    
    await batch.commit();
    return true;
  } catch (error) {
    console.error('Error accepting connection:', error);
    return false;
  }
}

// Reject connection request
 async function rejectConnectionRequest(requestId: string): Promise<boolean> {
  const batch = writeBatch(db);
  
  try {
    const requestRef = doc(db, 'connections', requestId);
    const requestSnap = await getDoc(requestRef);
    
    if (!requestSnap.exists()) {
      throw new Error('Request not found');
    }
    
    const requestData = requestSnap.data() as ConnectionRequest;
    const { doctorId, patientId } = requestData;
    
    // Update request status
    batch.update(requestRef, { 
      status: 'rejected',
      updatedAt: new Date()
    });
    
    // Remove from doctor's requests
    const doctorRef = doc(db, 'users', doctorId);
    batch.update(doctorRef, {
      connectionRequests: arrayRemove(requestData)
    });
    
    // Remove from patient's pending
    const patientRef = doc(db, 'users', patientId);
    batch.update(patientRef, {
      pendingConnections: arrayRemove(requestData)
    });
    
    await batch.commit();
    return true;
  } catch (error) {
    console.error('Error rejecting connection:', error);
    return false;
  }
}

// Check if users are connected
 async function checkConnection(user1Id: string, user2Id: string): Promise<boolean> {
  try {
    const userRef = doc(db, 'users', user1Id);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) return false;
    
    const activeConnections = userSnap.data()['activeConnections'] || [];
    return activeConnections.includes(user2Id);
  } catch (error) {
    console.error('Error checking connection:', error);
    return false;
  }
}

// Send notification to doctor
 async function sendDiagnosisNotification(
  doctorId: string,
  patientId: string,
  diagnosisId: string,
  toastr?: ToastrService
): Promise<void> {
  try {
    const notificationData: Notification = {
      id: `NOTIF_${Date.now()}`,
      title: "New Diagnose",
      message: "New Patient Sent Diagnose Need To Review.",
      type: 'diagnosis',
      recipientId: doctorId,
      senderId: patientId,
      relatedId: diagnosisId,
      read: false,
      createdAt: serverTimestamp()
    };

    await addDoc(collection(db, 'notifications'), notificationData);

    // Also update doctor's unread count
    await updateDoc(doc(db, 'users', doctorId), {
      unreadNotifications: arrayUnion(notificationData.id)
    });

    toastr?.success('Notification sent to doctor');
  } catch (error) {
    console.error('Error sending notification:', error);
    toastr?.error('Failed to send notification');
  }
}

// Get user notifications
 async function getUserNotifications(userId: string): Promise<Notification[]> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('recipientId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as Notification);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
}

// Mark notification as read
 async function markNotificationRead(notificationId: string, userId: string): Promise<void> {
  const batch = writeBatch(db);
  
  try {
    // Update notification
    batch.update(doc(db, 'notifications', notificationId), {
      read: true
    });

    // Remove from user's unread list
    batch.update(doc(db, 'users', userId), {
      unreadNotifications: arrayRemove(notificationId)
    });

    await batch.commit();
  } catch (error) {
    console.error('Error marking notification read:', error);
  }
}
}