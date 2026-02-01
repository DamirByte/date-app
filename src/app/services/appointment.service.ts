import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  // Using BehaviorSubject like useState in React, but for shared state
  private appointmentsSubject = new BehaviorSubject<any[]>([]);
  public appointments$ = this.appointmentsSubject.asObservable();

  constructor() {
    console.log('AppointmentService initialized');
  }

  getAppointments(): any[] {
    const apps = this.appointmentsSubject.value;
    console.log('Getting appointments, count:', apps.length);
    return apps;
  }

  addAppointment(appointment: any): void {
    const current = this.appointmentsSubject.value;
    console.log('Current appointments before add:', current.length);
    this.appointmentsSubject.next([...current, appointment]);
    console.log('Added appointment:', appointment);
  }

  updateAppointment(index: number, appointment: any): void {
    const current = this.appointmentsSubject.value;
    const updated = [...current];
    updated[index] = appointment;
    this.appointmentsSubject.next(updated);
  }

  deleteAppointment(index: number): void {
    const current = this.appointmentsSubject.value;
    const updated = current.filter((_, i) => i !== index);
    this.appointmentsSubject.next(updated);
  }
}

