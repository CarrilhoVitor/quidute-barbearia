import { computed, Injectable, signal } from '@angular/core';
import { Barber } from '../../core/models/barber.model';
import { BarberService } from '../../core/models/service.model';

@Injectable()
export class BookingFlowService {
  readonly step = signal(1);
  readonly selectedDate = signal('');
  readonly selectedBarber = signal<Barber | null>(null);
  readonly selectedTime = signal('');
  readonly selectedService = signal<BarberService | null>(null);
  readonly progress = computed(() => (this.step() / 5) * 100);

  selectDate(date: string): void {
    this.selectedDate.set(date);
    this.selectedBarber.set(null);
    this.selectedTime.set('');
    this.step.set(2);
  }

  selectBarber(barber: Barber): void {
    this.selectedBarber.set(barber);
    this.selectedTime.set('');
    this.step.set(3);
  }

  selectTime(time: string): void {
    this.selectedTime.set(time);
    this.step.set(4);
  }

  selectService(service: BarberService): void {
    this.selectedService.set(service);
    this.step.set(5);
  }

  previousStep(): void {
    this.step.update((step) => Math.max(1, step - 1));
  }

  reset(): void {
    this.step.set(1);
    this.selectedDate.set('');
    this.selectedBarber.set(null);
    this.selectedTime.set('');
    this.selectedService.set(null);
  }
}
