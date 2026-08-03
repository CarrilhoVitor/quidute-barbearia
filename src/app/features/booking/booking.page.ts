import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Barber } from '../../core/models/barber.model';
import { BarberService } from '../../core/models/service.model';
import { NotificationService } from '../../core/services/notification.service';
import { formatCurrency } from '../../core/utils/currency';
import { ServiceCatalogService } from '../home/service-catalog.service';
import { BookingApiService } from './booking-api.service';
import { BookingFlowService } from './booking-flow.service';

interface BookingDate {
  value: string;
  weekday: string;
  day: string;
  month: string;
}

interface TimeSlot {
  time: string;
  occupied: boolean;
}

@Component({
  selector: 'app-booking-page',
  imports: [FormsModule, MatButtonModule, MatIconModule, MatProgressBarModule, RouterLink],
  templateUrl: './booking.page.html',
  providers: [BookingFlowService],
})
export class BookingPage {
  private readonly catalog = inject(ServiceCatalogService);
  private readonly bookingApi = inject(BookingApiService);
  private readonly notification = inject(NotificationService);

  readonly flow = inject(BookingFlowService);
  readonly services = this.catalog.getServices();
  readonly dates = this.buildDates();
  readonly barbers: readonly Barber[] = [
    { id: 'diego', name: 'Diego', specialty: 'Cortes clássicos', image: 'assets/barbers/barber-1.webp' },
    { id: 'lucas', name: 'Lucas', specialty: 'Barba e acabamento', image: 'assets/barbers/barber-2.webp' },
    { id: 'rafael', name: 'Rafael', specialty: 'Cortes modernos', image: 'assets/barbers/barber-3.webp' },
    { id: 'andre', name: 'André', specialty: 'Visagismo', image: 'assets/barbers/barber-4.webp' },
    { id: 'marcos', name: 'Marcos', specialty: 'Corte e barba', image: 'assets/barbers/barber-5.webp' },
  ];
  readonly currency = formatCurrency;
  customerName = '';
  customerPhone = '';
  submitting = false;
  bookingComplete = false;

  get timeSlots(): readonly TimeSlot[] {
    const barberIndex = this.barbers.findIndex((barber) => barber.id === this.flow.selectedBarber()?.id);
    const dateIndex = this.dates.findIndex((date) => date.value === this.flow.selectedDate());
    const barberId = this.flow.selectedBarber()?.id ?? '';
    const bookedTimes = this.bookingApi.getUnavailableTimes(this.flow.selectedDate(), barberId);
    const allTimes = this.buildTimes('09:00', '18:00');
    return allTimes.map((time, index) => ({
      time,
      occupied: (index + barberIndex + dateIndex) % 4 === 0 || bookedTimes.includes(time),
    }));
  }

  get selectedDateLabel(): string {
    const date = this.dates.find((item) => item.value === this.flow.selectedDate());
    return date ? `${date.weekday}, ${date.day} de ${date.month}` : '';
  }

  isBarberAvailable(barber: Barber): boolean {
    const dateIndex = this.dates.findIndex((date) => date.value === this.flow.selectedDate());
    const barberIndex = this.barbers.findIndex((item) => item.id === barber.id);
    return (barberIndex + dateIndex) % 5 < 3;
  }

  chooseBarber(barber: Barber): void {
    if (this.isBarberAvailable(barber)) {
      this.flow.selectBarber(barber);
    }
  }

  formatPhone(value: string): void {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    if (digits.length <= 2) {
      this.customerPhone = digits ? `(${digits}` : '';
    } else if (digits.length <= 6) {
      this.customerPhone = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else if (digits.length <= 10) {
      this.customerPhone = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    } else {
      this.customerPhone = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    }
  }

  allowOnlyNumbers(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
    const isShortcut = (event.ctrlKey || event.metaKey) && ['a', 'c', 'v', 'x'].includes(event.key.toLowerCase());
    const isNumber = /^\d$/.test(event.key);

    if (!isNumber && !allowedKeys.includes(event.key) && !isShortcut) {
      event.preventDefault();
    }
  }

  confirmBooking(): void {
    const service = this.flow.selectedService();
    const barber = this.flow.selectedBarber();
    const name = this.customerName.trim();
    const phone = this.customerPhone.replace(/\D/g, '');

    if (!service || !barber || name.length < 3 || phone.length < 10) {
      this.notification.show('Preencha seu nome e um telefone válido.');
      return;
    }

    this.submitting = true;
    this.bookingApi
      .create({
        service,
        barber,
        date: this.flow.selectedDate(),
        dateLabel: this.selectedDateLabel,
        time: this.flow.selectedTime(),
        customer: { name, phone },
      })
      .pipe(finalize(() => (this.submitting = false)))
      .subscribe({
        next: () => {
          this.bookingComplete = true;
        },
        error: () => {
          this.notification.show('Este horário acabou de ser reservado. Escolha outro.');
          this.flow.step.set(3);
        },
      });
  }

  startAnotherBooking(): void {
    this.bookingComplete = false;
    this.customerName = '';
    this.customerPhone = '';
    this.flow.reset();
  }

  private buildDates(): readonly BookingDate[] {
    const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
    const month = new Intl.DateTimeFormat('pt-BR', { month: 'long' });

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      date.setDate(date.getDate() + index);
      return {
        value: date.toISOString().slice(0, 10),
        weekday: index === 0 ? 'Hoje' : index === 1 ? 'Amanhã' : weekday.format(date).replace('.', ''),
        day: String(date.getDate()).padStart(2, '0'),
        month: month.format(date),
      };
    });
  }

  private buildTimes(start: string, end: string): readonly string[] {
    const [startHour, startMinute] = start.split(':').map(Number);
    const [endHour, endMinute] = end.split(':').map(Number);
    const startTotal = startHour * 60 + startMinute;
    const endTotal = endHour * 60 + endMinute;

    return Array.from({ length: (endTotal - startTotal) / 30 }, (_, index) => {
      const total = startTotal + index * 30;
      return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    });
  }
}
