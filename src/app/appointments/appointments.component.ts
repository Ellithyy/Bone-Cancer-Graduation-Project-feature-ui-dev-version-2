
// import { Component } from '@angular/core';
// import { CommonModule } from '@angular/common';

// interface Appointment {
//   id: number;
//   patient: {
//     name: string;
//     avatar: string;
//   };
//   time: string;
//   date: string;
//   reason: string;
//   status: 'upcoming' | 'completed' | 'cancelled';
// }

// @Component({
//   selector: 'app-appointments',
//   standalone: true,
//   imports: [CommonModule],
//   template: `
//     <div *ngFor="let appointment of appointments" class="appointment">
//       <img [src]="appointment.patient.avatar" alt="{{appointment.patient.name}}" />
//       <div>
//         <h3>{{appointment.patient.name}}</h3>
//         <p>{{appointment.date}} at {{appointment.time}}</p>
//         <p>Reason: {{appointment.reason}}</p>
//         <p>Status: {{appointment.status}}</p>
//       </div>
//     </div>
//   `
// })

// export class AppointmentsComponent {
//   appointments: Appointment[] = [
//     {
//       id: 1,
//       patient: {
//         name: 'David Williams',
//         avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=40'
//       },
//       time: '09:30 AM',
//       date: 'Today, 15 Jun',
//       reason: 'Post-surgery check-up',
//       status: 'upcoming'
//     },
//     {
//       id: 2,
//       patient: {
//         name: 'Maria Rodriguez',
//         avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=40'
//       },
//       time: '11:15 AM',
//       date: 'Today, 15 Jun',
//       reason: 'MRI Results Review',
//       status: 'upcoming'
//     },
//     {
//       id: 3,
//       patient: {
//         name: 'James Chen',
//         avatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=40'
//       },
//       time: '01:30 PM',
//       date: 'Today, 15 Jun',
//       reason: 'Physical therapy consultation',
//       status: 'cancelled'
//     },
//     {
//       id: 4,
//       patient: {
//         name: 'Emma Wilson',
//         avatar: 'https://images.pexels.com/photos/1987301/pexels-photo-1987301.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=40'
//       },
//       time: '08:30 AM',
//       date: 'Yesterday, 14 Jun',
//       reason: 'Fracture follow-up',
//       status: 'completed'
//     }
//   ];
// }