import { computed, Injectable, signal } from '@angular/core';
import { BarberService } from '../../core/models/service.model';

@Injectable()
export class BookingFlowService {
  readonly step = signal(1);
  readonly selectedService = signal<BarberService | null>(null);
  readonly selectedDate = signal('Hoje, 27 jul');
  readonly selectedTime = signal('');
  readonly progress = computed(() => (this.step() / 3) * 100);

  selectService(service: BarberService): void {
    this.selectedService.set(service);
    this.step.set(2);
  }

  selectTime(time: string): void {
    this.selectedTime.set(time);
    this.step.set(3);
  }

  previousStep(): void {
    this.step.update((step) => Math.max(1, step - 1));
  }

  reset(): void {
    this.step.set(1);
    this.selectedService.set(null);
    this.selectedDate.set('Hoje, 27 jul');
    this.selectedTime.set('');
  }
}
