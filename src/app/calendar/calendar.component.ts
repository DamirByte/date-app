import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { AppointmentService } from '../services/appointment.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    DragDropModule
  ],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit, OnDestroy {
  // This is like useState in React, but I'm using a service instead
  appointments: any[] = [];
  appointmentForm: FormGroup;
  subscription: Subscription | null = null;

  // Getting current month and year for the calendar view
  currentDate = new Date();
  currentMonth = this.currentDate.getMonth();
  currentYear = this.currentDate.getFullYear();

  daysInMonth: any[] = [];
  monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                'July', 'August', 'September', 'October', 'November', 'December'];

  constructor(
    private fb: FormBuilder,
    private appointmentService: AppointmentService
  ) {
    // Setting up the form - similar to useForm in React Hook Form
    this.appointmentForm = this.fb.group({
      title: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      description: ['']
    });

    console.log('CalendarComponent constructor called');
  }

  // This is like useEffect in React - runs when component mounts
  ngOnInit(): void {
    console.log('ngOnInit - component mounted');
    
    // Manually subscribing because I'm not sure how async pipe works yet
    this.subscription = this.appointmentService.appointments$.subscribe(appointments => {
      this.appointments = appointments;
      console.log('Appointments updated:', appointments);
      this.generateCalendarDays();
    });

    // Tracking form changes - similar to watching form values in React
    this.appointmentForm.valueChanges.subscribe(value => {
      console.log('Form value changed:', value);
    });

    this.generateCalendarDays();
  }

  // Cleanup subscription - like cleanup in useEffect
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  generateCalendarDays(): void {
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const daysCount = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    console.log('Generating calendar days for:', this.currentMonth, this.currentYear);

    this.daysInMonth = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      this.daysInMonth.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysCount; day++) {
      const date = new Date(this.currentYear, this.currentMonth, day);
      const dayAppointments = this.getAppointmentsForDate(date);
      
      this.daysInMonth.push({
        day: day,
        date: date,
        appointments: dayAppointments
      });
    }

    console.log('Calendar days generated:', this.daysInMonth.length);
  }

  getAppointmentsForDate(date: Date): any[] {
    const dateStr = this.formatDate(date);
    const filtered = this.appointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return this.formatDate(aptDate) === dateStr;
    });
    console.log('Appointments for date', dateStr, ':', filtered.length);
    return filtered;
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onSubmit(): void {
    if (this.appointmentForm.valid) {
      const formValue = this.appointmentForm.value;
      
      // Creating appointment object with native Date
      const appointmentDate = new Date(formValue.date);
      const [hours, minutes] = formValue.time.split(':');
      appointmentDate.setHours(parseInt(hours), parseInt(minutes));

      const appointment = {
        id: Date.now(), // Simple ID generation
        title: formValue.title,
        date: appointmentDate.toISOString(),
        time: formValue.time,
        description: formValue.description || ''
      };

      console.log('Submitting appointment:', appointment);
      this.appointmentService.addAppointment(appointment);
      
      // Reset form
      this.appointmentForm.reset();
    } else {
      console.log('Form is invalid');
    }
  }

  // Drag and drop handler - similar to onDragEnd in React DnD
  drop(event: CdkDragDrop<any[]>): void {
    console.log('Drag drop event:', event);
    console.log('Previous index:', event.previousIndex, 'Current index:', event.currentIndex);
    
    if (event.previousContainer === event.container) {
      moveItemInArray(this.appointments, event.previousIndex, event.currentIndex);
      
      // Update service with new order - accessing private property directly (not ideal but works)
      const current = this.appointmentService.getAppointments();
      moveItemInArray(current, event.previousIndex, event.currentIndex);
      this.appointmentService['appointmentsSubject'].next([...current]);
    } else {
      console.log('Different containers - not handling cross-container drag yet');
    }
  }

  deleteAppointment(appointment: any): void {
    console.log('Deleting appointment:', appointment);
    const current = this.appointmentService.getAppointments();
    const index = current.findIndex(apt => apt.id === appointment.id);
    if (index !== -1) {
      this.appointmentService.deleteAppointment(index);
    } else {
      console.log('Appointment not found for deletion');
    }
  }

  previousMonth(): void {
    console.log('Previous month clicked');
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    this.generateCalendarDays();
  }

  nextMonth(): void {
    console.log('Next month clicked');
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }

    this.generateCalendarDays();
  }
}

