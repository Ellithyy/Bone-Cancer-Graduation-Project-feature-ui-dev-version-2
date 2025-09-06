import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-doctorcta',
  imports: [],
  templateUrl: './doctorcta.component.html',
  styleUrl: './doctorcta.component.scss'
})
export class DoctorctaComponent {
  constructor(private router: Router) { }

  goUploadDiagnose() {
    this.router.navigate(['/svm']);
  }
  goToChat() {
    this.router.navigate(['/patientchat']);
  }
 

}
