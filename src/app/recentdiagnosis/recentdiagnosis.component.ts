import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Diagnosis {
  id: number;
  patient: {
    name: string;
    avatar: string;
  };
  date: string;
  diagnosis: string;
  riskLevel: 'low' | 'medium' | 'high';
}

@Component({
  selector: 'app-recentdiagnosis',
  imports: [CommonModule],
  templateUrl: './recentdiagnosis.component.html',
  styleUrl: './recentdiagnosis.component.scss'
})
export class RecentdiagnosisComponent {

  recentDiagnoses: Diagnosis[] = [
    {
      id: 1,
      patient: {
        name: 'Emma Wilson',
        avatar: 'https://images.pexels.com/photos/1987301/pexels-photo-1987301.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=40'
      },
      date: '15 Jun 2025',
      diagnosis: 'Distal Radius Fracture',
      riskLevel: 'medium'
    },
    {
      id: 2,
      patient: {
        name: 'James Rodriguez',
        avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=40'
      },
      date: '14 Jun 2025',
      diagnosis: 'Anterior Cruciate Ligament Tear',
      riskLevel: 'high'
    },
    {
      id: 3,
      patient: {
        name: 'Sophia Smith',
        avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=40'
      },
      date: '13 Jun 2025',
      diagnosis: 'Osteoarthritis - Knee',
      riskLevel: 'low'
    },
    {
      id: 4,
      patient: {
        name: 'Marcus Johnson',
        avatar: 'https://images.pexels.com/photos/2269872/pexels-photo-2269872.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=40'
      },
      date: '13 Jun 2025',
      diagnosis: 'Lumbar Spine Herniation',
      riskLevel: 'medium'
    },
    {
      id: 5,
      patient: {
        name: 'Eliza Chen',
        avatar: 'https://images.pexels.com/photos/1462630/pexels-photo-1462630.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=40'
      },
      date: '12 Jun 2025',
      diagnosis: 'Rotator Cuff Tear',
      riskLevel: 'high'
    }
  ];


}
