import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { BookingRequest } from '../../core/models/booking.model';
import { NotificationService } from '../../core/services/notification.service';
import { BookingApiService } from '../booking/booking-api.service';

interface RescheduleDate {
  value: string;
  label: string;
}

@Component({
  selector: 'app-customer-bookings-page',
  imports: [MatButtonModule, MatIconModule, RouterLink],
  templateUrl: './customer-bookings.page.html',
})
export class CustomerBookingsPage {
  private readonly bookingApi = inject(BookingApiService);
  private readonly notification = inject(NotificationService);

  readonly bookings = signal<readonly BookingRequest[]>(this.bookingApi.getAll());
  readonly editingId = signal<string | null>(null);
  readonly selectedDate = signal('');
  readonly dates = this.buildDates();

  startReschedule(booking: BookingRequest): void {
    this.editingId.set(booking.id ?? null);
    this.selectedDate.set(booking.date);
  }

  closeReschedule(): void {
    this.editingId.set(null);
    this.selectedDate.set('');
  }

  cancel(booking: BookingRequest): void {
    if (!booking.id || !confirm(`Cancelar o horário de ${booking.dateLabel} às ${booking.time}?`)) {
      return;
    }

    this.bookingApi.cancel(booking.id);
    this.refresh();
    this.notification.show('Agendamento cancelado. O horário foi liberado.');
  }

  reschedule(booking: BookingRequest, time: string): void {
    if (!booking.id) return;
    const date = this.dates.find((item) => item.value === this.selectedDate());
    if (!date || !this.bookingApi.reschedule(booking.id, date.value, date.label, time)) {
      this.notification.show('Este horário não está mais disponível.');
      return;
    }

    this.refresh();
    this.closeReschedule();
    this.notification.show('Agendamento reagendado com sucesso.');
  }

  timeSlots(booking: BookingRequest): readonly { time: string; occupied: boolean }[] {
    const date = this.selectedDate();
    const barberId = booking.barber?.id ?? '';
    const bookedTimes = this.bookingApi.getUnavailableTimes(date, barberId, booking.id);
    return this.buildTimes().map((time, index) => ({
      time,
      occupied: (index + this.dateOffset(date)) % 4 === 0 || bookedTimes.includes(time),
    }));
  }

  private refresh(): void {
    this.bookings.set(this.bookingApi.getAll());
  }

  private buildDates(): readonly RescheduleDate[] {
    const formatter = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    });
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      date.setDate(date.getDate() + index);
      const day = formatter.format(date).replace(/\./g, '');
      return {
        value: date.toISOString().slice(0, 10),
        label: index === 0 ? `Hoje, ${day.replace(/^[^,]+,?\s*/, '')}` : day,
      };
    });
  }

  private buildTimes(): readonly string[] {
    return Array.from({ length: 18 }, (_, index) => {
      const total = 9 * 60 + index * 30;
      return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    });
  }

  private dateOffset(value: string): number {
    return Math.max(0, this.dates.findIndex((date) => date.value === value));
  }
}
