import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { LucideAngularModule, Stethoscope } from 'lucide-angular';

@Component({
  selector: 'app-doctornotes',
  standalone: true,
  imports: [LucideAngularModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './doctornotes.component.html',
  styleUrls: ['./doctornotes.component.scss']
})
export class DoctornotesComponent {
  stethoscopeIcon = Stethoscope;
}
