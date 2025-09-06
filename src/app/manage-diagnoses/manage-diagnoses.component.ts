// manage-diagnoses.component.ts
import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Diagnosis {
  id: number;
  patientName: string;
  condition: string;
  date: string;
  avatar: string | null;
  description: string;
}

@Component({
  selector: 'app-manage-diagnoses',
  templateUrl: './manage-diagnoses.component.html',
  styleUrls: ['./manage-diagnoses.component.scss'],
  standalone: true,
  imports: [NgFor, NgIf, FormsModule]
})
export class ManageDiagnosesComponent {
  diagnoses: Diagnosis[] = [
    {
      id: 1,
      patientName: 'Nour Ahmed',
      condition: 'Benign',
      date: 'Jun 8, 2025',
      avatar: '/api/placeholder/60/60',
      description: 'Regular checkup - no complications found'
    },
    // ... other diagnosis objects
  ];

  selectedDiagnosis: Diagnosis | null = null;
  showDeleteModal = false;
  searchTerm = '';
  filterCondition = 'All';

  handleDelete(id: number) {
    this.diagnoses = this.diagnoses.filter(d => d.id !== id);
    this.showDeleteModal = false;
    this.selectedDiagnosis = null;
  }

  handleInfo(diagnosis: Diagnosis) {
    this.selectedDiagnosis = diagnosis;
  }

  get filteredDiagnoses() {
    return this.diagnoses.filter(d => {
      const matchesSearch = d.patientName.toLowerCase().includes(this.searchTerm.toLowerCase()) || 
                           d.condition.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesFilter = this.filterCondition === 'All' || d.condition === this.filterCondition;
      return matchesSearch && matchesFilter;
    });
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  getConditionColor(condition: string): string {
    switch(condition.toLowerCase()) {
      case 'benign': return 'bg-green-50 text-green-700';
      case 'malignant': return 'bg-red-50 text-red-700';
      case 'pending': return 'bg-yellow-50 text-yellow-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  }
}