import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { 
  Stethoscope, 
  Brain, 
  FileText, 
  Shield, 
  Clock, 
  Search, 
  Calendar, 
  Lock
} from 'lucide-angular';

@Component({
  selector: 'app-aiassistant',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './aiassistant.component.html',
  styleUrls: ['./aiassistant.component.scss']
})
export class AiassistantComponent {
  brainIcon = 'brain';
  clockIcon = Clock;
  shieldIcon = Shield;
}
