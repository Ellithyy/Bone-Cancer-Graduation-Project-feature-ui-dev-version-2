import { Component } from '@angular/core';

interface NewsItem {
  id: number;
  title: string;
  content: string;
  imageUrl: string;
  date: Date;
}

@Component({
  selector: 'app-news-feed',
  standalone: true,
  imports: [],
  templateUrl: './news-feed.component.html',
  styleUrls: ['./news-feed.component.scss']
})
export class NewsFeedComponent {
  // Sample news data with images
  newsItems: NewsItem[] = [
    {
      id: 1,
      title: 'Breakthrough in Medical Research',
      content: 'Scientists discover new treatment options...',
      imageUrl: 'assets/images/research.jpg',
      date: new Date('2023-05-15')
    },
    {
      id: 2,
      title: 'Hospital Opens New Wing',
      content: 'The new facility includes state-of-the-art equipment...',
      imageUrl: 'assets/images/hospital.jpg',
      date: new Date('2023-05-10')
    },
    {
      id: 3,
      title: 'Community Health Initiative',
      content: 'Free health screenings available this weekend...',
      imageUrl: 'assets/images/community.jpg',
      date: new Date('2023-05-05')
    }
  ];

  // Current selected image for modal
  selectedImage: string | null = null;
  isModalOpen = false;

  // Opens the modal with the clicked image
  openImageModal(imageUrl: string): void {
    this.selectedImage = imageUrl;
    this.isModalOpen = true;
    document.body.style.overflow = 'hidden'; // Prevent scrolling when modal is open
  }

  // Closes the modal
  closeImageModal(): void {
    this.isModalOpen = false;
    this.selectedImage = null;
    document.body.style.overflow = ''; // Re-enable scrolling
  }

  // Handle keyboard events (ESC to close)
  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.isModalOpen) {
      this.closeImageModal();
    }
  }
}