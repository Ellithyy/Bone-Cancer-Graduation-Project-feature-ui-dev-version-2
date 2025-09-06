import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { LucideAngularModule, Shield, Clock, Search } from 'lucide-angular';

@Component({
  selector: 'app-doctorbenefits',
  standalone: true,
  imports: [LucideAngularModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './doctorbenefits.component.html',
  styleUrls: ['./doctorbenefits.component.scss']
})
export class DoctorbenefitsComponent {
  shieldIcon = Shield;
  clockIcon = Clock;
  searchIcon = Search;
}
