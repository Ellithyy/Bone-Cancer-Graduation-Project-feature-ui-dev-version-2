import { Component, ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DoctorhowitworksComponent } from "../doctorhowitworks/doctorhowitworks.component";
import { DoctorHeroComponent } from "../doctor-hero/doctor-hero.component";
import { AiassistantComponent } from "../aiassistant/aiassistant.component";
import { DoctorhiwComponent } from "../doctorhiw/doctorhiw.component";
import { FooterComponent } from "../footer/footer.component";
import { DoctorctaComponent } from '../doctorcta/doctorcta.component';
import { DoctornotesComponent } from "../doctornotes/doctornotes.component";
import { DoctorbenefitsComponent } from "../doctorbenefits/doctorbenefits.component";
import { CarouselComponent } from '../carousel/carousel.component';

@Component({
  selector: 'app-doctor-home',
  standalone: true,
  imports: [CommonModule, DoctorhowitworksComponent, DoctorHeroComponent, AiassistantComponent, DoctorctaComponent, DoctornotesComponent, DoctorbenefitsComponent, CarouselComponent],
  templateUrl: './doctor-home.component.html',
  styleUrls: ['./doctor-home.component.scss']
})
export class DoctorHomeComponent {
}
