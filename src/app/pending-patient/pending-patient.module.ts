import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PendingComponent } from './pending-patient.component';

@NgModule({
  imports: [
    PendingComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  exports: [PendingComponent]
})
export class PendingPatientModule { }
