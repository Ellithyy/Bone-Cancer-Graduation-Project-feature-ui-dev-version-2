import {
  Component,
  inject,
  ViewChild,
  ElementRef,
  OnDestroy,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  Firestore,
  collection,
  collectionData,
  addDoc,
  doc,
  setDoc,
  getDoc,
  query,
  orderBy,
  where,
  onSnapshot,
  Unsubscribe
} from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

interface Message {
  id?: string;
  text: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  timestamp: any;
  [key: string]: any;
}

interface Peer {
  id: string;
  name: string;
  uid: string;
  specialty?: string;
  avatarUrl?: string;
  lastMessage?: string;
  lastTimestamp?: any;
  unreadCount?: number;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './patientchat.component.html',
  styleUrls: ['./patientchat.component.scss']
})
export class ChatComponent implements OnInit, OnDestroy {
  @ViewChild('messagesEnd') private messagesEnd!: ElementRef;
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('searchInput') searchInput!: ElementRef;

  peers: Peer[] = [];
  filteredPeers: Peer[] = [];
  selectedPeerId: string | null = null;
  selectedPeer: Peer | null = null;
  newMessage: string = '';
  isLoading: boolean = false;
  isSending: boolean = false;
  error: string | null = null;
  messages: Message[] = [];
  chatId: string = '';
  showNewMessageIndicator: boolean = false;
  searchQuery: string = '';
  private searchSubject = new Subject<string>();

  private isInitialLoad: boolean = true;
  private userScrolledUp: boolean = false;
  private messagesSubscription!: Subscription;
  private doctorsSubscription!: Unsubscribe;

  firestore: Firestore = inject(Firestore);
  auth: Auth = inject(Auth);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private route: ActivatedRoute = inject(ActivatedRoute);
  
  CURRENT_USER_ID: string = '';
  userType: 'doctor' | 'patient' = 'patient';

  currentUserName: string = '';
  currentUserAvatar: string = '';

  constructor() {
    const user = this.auth.currentUser;
    this.CURRENT_USER_ID = user?.uid || localStorage.getItem('uid') || 'unknown';
    this.userType = (localStorage.getItem('userType') as any) || 'patient';
    this.currentUserName = localStorage.getItem('name') || '';
    this.currentUserAvatar = localStorage.getItem('profileImage') || '';
  }

  async ngOnInit() {
    this.loadPeers();
    this.checkQueryParams();

    // Setup search debounce
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(searchTerm => {
      this.searchPeers(searchTerm);
    });

    // جلب بيانات المريض من Firestore إذا لم تكن موجودة في localStorage
    if (!this.currentUserName || !this.currentUserAvatar) {
      const userDoc = await getDoc(doc(this.firestore, 'users', this.CURRENT_USER_ID));
      if (userDoc.exists()) {
        const data = userDoc.data();
        this.currentUserName = data['name'] || '';
        this.currentUserAvatar = data['profileImage'] || '';
      }
    }
  }

  ngOnDestroy() {
    if (this.messagesSubscription) this.messagesSubscription.unsubscribe();
    if (this.doctorsSubscription) this.doctorsSubscription();
    this.searchSubject.complete();
  }

  onSearchInput(event: Event) {
    const searchTerm = (event.target as HTMLInputElement).value;
    this.searchSubject.next(searchTerm);
  }

  searchPeers(searchTerm: string) {
    if (!searchTerm.trim()) {
      this.filteredPeers = [...this.peers];
      return;
    }

    const term = searchTerm.toLowerCase();
    this.filteredPeers = this.peers.filter(peer => 
      peer.name.toLowerCase().includes(term) || 
      (peer.specialty && peer.specialty.toLowerCase().includes(term))
    );
  }

  clearSearch() {
    this.searchQuery = '';
    this.filteredPeers = [...this.peers];
    this.searchInput.nativeElement.value = '';
  }

  private checkQueryParams() {
    this.route.queryParams.subscribe(params => {
      if (params['autoSelect'] === 'true' && params['selectedDoctorId']) {
        const doctorId = params['selectedDoctorId'];
        const doctorName = params['selectedDoctorName'];
        
        // Check if doctor exists in peers, if not add them
        const existingDoctor = this.peers.find(p => p.uid === doctorId);
        if (!existingDoctor) {
          this.peers.push({
            id: doctorId,
            uid: doctorId,
            name: doctorName || 'Doctor'
          });
        }
        
        // Auto-select the doctor
        setTimeout(() => {
          this.selectPeer(doctorId);
        }, 500);
      }
    });
  }

  private loadPeers() {
    // تحديد نوع الطرف الآخر
    const targetType = this.userType === 'patient' ? 'doctor' : 'patient';
    const peersQuery = query(collection(this.firestore, 'users'), where('userType', '==', targetType));
    this.doctorsSubscription = onSnapshot(peersQuery, snapshot => {
      this.peers = snapshot.docs.map(docSnap => {
        const userData = docSnap.data();
        return {
          id: docSnap.id,
          uid: userData['uid'] || docSnap.id,
          name: userData['name'] || (targetType === 'doctor' ? 'Unknown Doctor' : 'Unknown Patient'),
          specialty: userData['specialty'] || '',
          avatarUrl: userData['avatarUrl'] || userData['profileImage'] || '',
          lastMessage: userData['lastMessage'] || '',
          lastTimestamp: userData['lastTimestamp'] ? userData['lastTimestamp'].toDate() : null
        };
      });

      // Sort peers by last message timestamp (newest first)
      this.peers.sort((a, b) => {
        const timeA = a.lastTimestamp ? a.lastTimestamp.getTime() : 0;
        const timeB = b.lastTimestamp ? b.lastTimestamp.getTime() : 0;
        return timeB - timeA;
      });

      this.filteredPeers = [...this.peers];
      this.cdr.detectChanges();
    }, error => {
      console.error('Error loading peers:', error);
      this.error = 'Failed to load peers';
    });
  }

  getNameInitials(name: string | null | undefined): string {
    return name?.slice(0, 2).toUpperCase() || '';
  }

  async selectPeer(peerId: string) {
    this.selectedPeerId = peerId;
    this.selectedPeer = this.peers.find(p => p.id === peerId) || null;
    this.messages = [];
    this.error = null;
    this.isLoading = true;
    this.isInitialLoad = true;
    this.userScrolledUp = false;

    const selectedPeer = this.peers.find(p => p.id === peerId);
    if (!selectedPeer) {
      this.error = 'Peer not found';
      this.isLoading = false;
      return;
    }

    const ids = [this.CURRENT_USER_ID, selectedPeer.uid].sort();
    this.chatId = `${ids[0]}_${ids[1]}`;

    try {
      const chatDocRef = doc(this.firestore, `chats/${this.chatId}`);
      const existingChat = await getDoc(chatDocRef);

      if (!existingChat.exists()) {
        await setDoc(chatDocRef, {
          participants: [this.CURRENT_USER_ID, selectedPeer.uid],
          lastMessage: '',
          lastTimestamp: new Date()
        });
      }

      const messagesRef = collection(this.firestore, `chats/${this.chatId}/messages`);
      const messagesQuery = query(messagesRef, orderBy('timestamp'));

      if (this.messagesSubscription) this.messagesSubscription.unsubscribe();

      this.messagesSubscription = collectionData(messagesQuery, { idField: 'id' }).subscribe({
        next: (msgs: any[]) => {
          const prevLength = this.messages.length;
          this.messages = msgs.map(msg => ({
            id: msg.id,
            text: msg.text,
            senderId: msg.senderId,
            senderName: msg.senderName,
            senderAvatar: msg.senderAvatar,
            timestamp: msg.timestamp
          }));
          this.isLoading = false;
          this.cdr.detectChanges();

          const lastMessage = msgs.at(-1);
          if (this.isInitialLoad) {
            this.isInitialLoad = false;
          } else if (lastMessage?.senderId !== this.CURRENT_USER_ID && !this.userScrolledUp) {
            this.showNewMessageIndicator = true;
          }

          if (this.messagesContainer?.nativeElement) {
            this.messagesContainer.nativeElement.scrollTop = 0;
          }
        },
        error: (err) => {
          console.error(err);
          this.error = 'Failed to load messages.';
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });

    } catch (error) {
      console.error(error);
      this.error = 'Failed to initialize chat.';
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  goBack() {
    this.selectedPeerId = null;
    this.selectedPeer = null;
    this.messages = [];
    this.error = null;
    this.chatId = '';
    if (this.messagesSubscription) this.messagesSubscription.unsubscribe();
  }

  async sendMessage() {
    if (!this.newMessage.trim() || !this.chatId || !this.selectedPeer) return;

    this.isSending = true;
    const timestamp = new Date();

    try {
      const message = {
        text: this.newMessage,
        senderId: this.CURRENT_USER_ID,
        senderName: this.currentUserName,
        senderAvatar: this.currentUserAvatar,
        timestamp: timestamp
      };

      const messagesRef = collection(this.firestore, `chats/${this.chatId}/messages`);
      await addDoc(messagesRef, message);

      const chatDocRef = doc(this.firestore, `chats/${this.chatId}`);
      await setDoc(chatDocRef, {
        lastMessage: this.newMessage,
        lastTimestamp: timestamp
      }, { merge: true });

      // Update peer's last message in the peers list
      const peerIndex = this.peers.findIndex(p => p.id === this.selectedPeerId);
      if (peerIndex !== -1) {
        this.peers[peerIndex].lastMessage = this.newMessage;
        this.peers[peerIndex].lastTimestamp = timestamp;
        
        // Move the peer to the top of the list
        const movedPeer = this.peers.splice(peerIndex, 1)[0];
        this.peers.unshift(movedPeer);
        
        this.filteredPeers = [...this.peers];
      }

      // Save chat to current user path (patient)
      const currentUserChatsRef = doc(this.firestore,
        `patients/${this.CURRENT_USER_ID}/chats/${this.chatId}`);
      await setDoc(currentUserChatsRef, {
        chatId: this.chatId,
        peerId: this.selectedPeer.uid,
        peerType: 'doctor',
        lastMessage: this.newMessage,
        lastTimestamp: timestamp
      }, { merge: true });

      // Save chat to peer user path (doctor)
      const doctorChatsRef = doc(this.firestore,
        `doctors/${this.selectedPeer.uid}/chats/${this.chatId}`);
      await setDoc(doctorChatsRef, {
        chatId: this.chatId,
        peerId: this.CURRENT_USER_ID,
        peerType: 'patient',
        lastMessage: this.newMessage,
        lastTimestamp: timestamp,
        patientName: this.currentUserName,
        patientAvatar: this.currentUserAvatar
      }, { merge: true });

      this.newMessage = '';
    } catch (error) {
      console.error(error);
      this.error = 'Failed to send message.';
    } finally {
      this.isSending = false;
    }
  }

  onMessagesScroll(event: Event) {
    const element = event.target as HTMLElement;
    const scrollThreshold = 100;
    this.userScrolledUp = element.scrollHeight - element.scrollTop - element.clientHeight > scrollThreshold;

    if (!this.userScrolledUp && this.showNewMessageIndicator) {
      this.showNewMessageIndicator = false;
    }
  }

  scrollToBottom(): void {
    try {
      if (this.messagesEnd?.nativeElement) {
        this.messagesEnd.nativeElement.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err) {
      console.error('Scroll to bottom failed:', err);
    }
  }
}