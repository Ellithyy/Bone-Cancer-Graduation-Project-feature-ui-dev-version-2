import { Component, inject, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Firestore, collection, collectionData, addDoc, doc, setDoc, getDoc, query, orderBy } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('messagesEnd') private messagesEnd!: ElementRef;
  
  patients: any[] = [];
  selectedPatientId: string | null = null;
  selectedPatient: any | null = null;
  newMessage: string = '';
  isLoading: boolean = false;
  isSending: boolean = false;
  error: string | null = null;
  messages: any[] = [];
  chatId: string = '';

  firestore: Firestore = inject(Firestore);
  auth: Auth = inject(Auth);
  CURRENT_USER_ID: string = '';
  unsubscribeMessages!: () => void;

  constructor() {
    this.initializePatients();
    this.initializeCurrentUser();
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  ngOnDestroy() {
    if (this.unsubscribeMessages) {
      this.unsubscribeMessages();
    }
  }

  private initializePatients() {
    // جلب المرضى من Firebase بدلاً من القائمة الثابتة
    // يمكنك استبدال هذا بطلب حقيقي لقاعدة البيانات
    this.patients = [
      { id: 'm5YSNP3sOrfcWcneWCJynhda1F73', name: 'Patient Onef' },
      { id: 'patient2', name: 'Patient Two' }
    ];
  }

  private initializeCurrentUser() {
    const user = this.auth.currentUser;
    if (user) {
      this.CURRENT_USER_ID = user.uid;
      localStorage.setItem('uid', user.uid);
    } else {
      this.CURRENT_USER_ID = localStorage.getItem('uid') || 'doctor123';
    }
  }

  getNameInitials(name: any): string {
    if (!name) return '';
    return name.slice(0, 2).toUpperCase();
  }

  async selectPatient(patientId: string) {
    this.selectedPatientId = patientId;
    this.selectedPatient = this.patients.find(p => p.id === patientId) || null;
    this.messages = [];
    this.error = null;
    this.isLoading = true;

    // إنشاء chatId ثابت بنفس الترتيب لكل المشاركين
    const ids = [this.CURRENT_USER_ID, patientId].sort();
    this.chatId = `${ids[0]}_${ids[1]}`;

    try {
      // إنشاء الدردشة إذا لم تكن موجودة
      const chatDocRef = doc(this.firestore, `chats/${this.chatId}`);
      const existingChat = await getDoc(chatDocRef);

      if (!existingChat.exists()) {
        await setDoc(chatDocRef, {
          participants: [this.CURRENT_USER_ID, patientId],
          lastMessage: '',
          lastTimestamp: new Date()
        });
      }

      // جلب الرسائل مع تحديث تلقائي
      const messagesRef = collection(this.firestore, `chats/${this.chatId}/messages`);
      const messagesQuery = query(messagesRef, orderBy('timestamp'));

      const messagesSubscription = collectionData(messagesQuery, { idField: 'id' }).subscribe({
        next: (msgs) => {
          this.messages = msgs;
          this.isLoading = false;
          this.scrollToBottom();
        },
        error: (err) => {
          console.error(err);
          this.error = 'Failed to load messages.';
          this.isLoading = false;
        }
      });

      // حفظ دالة إلغاء الاشتراك للتدمير
      this.unsubscribeMessages = () => messagesSubscription.unsubscribe();
      
    } catch (error) {
      console.error(error);
      this.error = 'Failed to initialize chat.';
      this.isLoading = false;
    }
  }

  goBack() {
    this.selectedPatientId = null;
    this.selectedPatient = null;
    this.messages = [];
    this.error = null;
    this.chatId = '';
    
    if (this.unsubscribeMessages) {
      this.unsubscribeMessages();
    }
  }

  async sendMessage() {
    if (!this.newMessage.trim() || !this.chatId) return;

    this.isSending = true;
    const timestamp = new Date();

    try {
      const message = {
        text: this.newMessage,
        senderId: this.CURRENT_USER_ID,
        timestamp: timestamp
      };

      // إضافة الرسالة إلى قاعدة البيانات
      const messagesRef = collection(this.firestore, `chats/${this.chatId}/messages`);
      await addDoc(messagesRef, message);

      // تحديث آخر رسالة في المحادثة
      const chatDocRef = doc(this.firestore, `chats/${this.chatId}`);
      await setDoc(chatDocRef, {
        lastMessage: this.newMessage,
        lastTimestamp: timestamp
      }, { merge: true });

      this.newMessage = '';
      this.scrollToBottom();
    } catch (error) {
      console.error(error);
      this.error = 'Failed to send message.';
    } finally {
      this.isSending = false;
    }
  }

  private scrollToBottom(): void {
    try {
      setTimeout(() => {
        this.messagesEnd.nativeElement.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      console.error('Failed to scroll to bottom:', err);
    }
  }
}