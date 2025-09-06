import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface ScanItem {
  id: number;
  thumbnail: string;
  patientName: string;
  scanType: string;
  date: string;
  status: 'pending' | 'reviewed' | 'flagged';
}

@Component({
  selector: 'app-scanreview',
  imports: [CommonModule],
  templateUrl: './scanreview.component.html',
  styleUrl: './scanreview.component.scss'
})
export class ScanreviewComponent {

  recentScans: ScanItem[] = [
    {
      id: 1,
      thumbnail: 'https://images.pexels.com/photos/4226119/pexels-photo-4226119.jpeg?auto=compress&cs=tinysrgb&w=640',
      patientName: 'John Dorian',
      scanType: 'Knee X-Ray',
      date: '15 Jun 2025',
      status: 'pending'
    },
    {
      id: 2,
      thumbnail: 'https://images.pexels.com/photos/4226217/pexels-photo-4226217.jpeg?auto=compress&cs=tinysrgb&w=640',
      patientName: 'Maria Garcia',
      scanType: 'Spine MRI',
      date: '14 Jun 2025',
      status: 'reviewed'
    },
    {
      id: 3,
      thumbnail: 'https://images.pexels.com/photos/6749773/pexels-photo-6749773.jpeg?auto=compress&cs=tinysrgb&w=640',
      patientName: 'Robert Chen',
      scanType: 'Shoulder X-Ray',
      date: '14 Jun 2025',
      status: 'flagged'
    },
    {
      id: 4,
      thumbnail: 'https://images.pexels.com/photos/4226264/pexels-photo-4226264.jpeg?auto=compress&cs=tinysrgb&w=640',
      patientName: 'Sarah Miller',
      scanType: 'Wrist CT Scan',
      date: '13 Jun 2025',
      status: 'pending'
    }
  ];
}
