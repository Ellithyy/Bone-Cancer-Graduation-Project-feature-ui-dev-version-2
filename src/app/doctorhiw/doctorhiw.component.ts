import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { LucideAngularModule, FileText, Search } from 'lucide-angular';

@Component({
  selector: 'app-doctorhiw',
  imports: [LucideAngularModule],
  templateUrl: './doctorhiw.component.html',
  styleUrls: ['./doctorhiw.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DoctorhiwComponent {
  fileTextIcon = FileText;
  searchIcon = Search;
}
