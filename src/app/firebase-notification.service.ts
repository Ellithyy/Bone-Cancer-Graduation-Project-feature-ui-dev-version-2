import { Injectable } from '@angular/core';
import { Firestore, collection, addDoc, serverTimestamp } from '@angular/fire/firestore';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class FirebaseNotificationService {
  constructor(private firestore: Firestore, private http: HttpClient) {}

  async sendPushNotification({ token, title, body }: { token: string; title: string; body: string }) {
    const serverKey = 'YOUR_SERVER_KEY_HERE'; // هتجيب ده من Firebase Console
    const headers = {
      Authorization: `key=${serverKey}`,
      'Content-Type': 'application/json',
    };
    const bodyData = {
      to: token,
      notification: {
        title,
        body,
      },
    };

    await this.http
      .post('https://fcm.googleapis.com/fcm/send', bodyData, { headers })
      .toPromise()
      .catch(err => console.error('FCM error:', err));
  }

  async saveNotificationToFirestore({
    userId,
    title,
    body,
  }: {
    userId: string;
    title: string;
    body: string;
  }) {
    const ref = collection(this.firestore, 'notifications');
    await addDoc(ref, {
      userId,
      title,
      body,
      timestamp: serverTimestamp(),
    });
  }
}
