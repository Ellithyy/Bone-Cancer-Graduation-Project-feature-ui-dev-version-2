import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { PendingComponent } from './pending-patient/pending-patient.component';
import { ConnectWithDoctorComponent } from '../connect-with-doctor.component';

@NgModule({
  declarations: [
  ],
  imports: [
    BrowserModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PendingComponent,
    ConnectWithDoctorComponent
  ],
  bootstrap: []
})
export class AppModule { }
