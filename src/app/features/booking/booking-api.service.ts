import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { BookingRequest } from '../../core/models/booking.model';

@Injectable({ providedIn: 'root' })
export class BookingApiService {
  private readonly storageKey = 'quidute-demo-bookings';

  // Persistência local para a demonstração. A interface permanece pronta para uma futura API HTTP.
  create(request: BookingRequest): Observable<BookingRequest> {
    const bookings = this.readBookings();
    const hasConflict = bookings.some(
      (booking) =>
        booking.barber?.id === request.barber.id &&
        booking.date === request.date &&
        booking.time === request.time,
    );

    if (hasConflict) {
      return throwError(() => new Error('Horário indisponível'));
    }

    const savedBooking: BookingRequest = {
      ...request,
      id: crypto.randomUUID(),
      status: 'confirmado',
      createdAt: new Date().toISOString(),
    };

    try {
      this.saveBookings([...bookings, savedBooking]);
    } catch {
      return throwError(() => new Error('Não foi possível salvar a reserva'));
    }
    return of(savedBooking).pipe(delay(500));
  }

  getAll(): readonly BookingRequest[] {
    return this.readBookings()
      .filter((booking) => booking.id && booking.barber && booking.customer)
      .sort((a, b) => {
        if (a.status === 'cancelado' && b.status !== 'cancelado') return 1;
        if (a.status !== 'cancelado' && b.status === 'cancelado') return -1;
        return `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);
      });
  }

  getBookedTimes(date: string, barberId: string, ignoredBookingId?: string): readonly string[] {
    return this.readBookings()
      .filter(
        (booking) =>
          booking.id !== ignoredBookingId &&
          booking.status !== 'cancelado' &&
          booking.date === date &&
          booking.barber?.id === barberId,
      )
      .map((booking) => booking.time);
  }

  cancel(id: string): void {
    this.saveBookings(
      this.readBookings().map((booking) =>
        booking.id === id ? { ...booking, status: 'cancelado' as const } : booking,
      ),
    );
  }

  reschedule(id: string, date: string, dateLabel: string, time: string): boolean {
    const bookings = this.readBookings();
    const current = bookings.find((booking) => booking.id === id);
    if (!current?.barber || this.getBookedTimes(date, current.barber.id, id).includes(time)) {
      return false;
    }

    this.saveBookings(
      bookings.map((booking) =>
        booking.id === id ? { ...booking, date, dateLabel, time, status: 'confirmado' as const } : booking,
      ),
    );
    return true;
  }

  private readBookings(): BookingRequest[] {
    try {
      const stored = JSON.parse(localStorage.getItem(this.storageKey) ?? '[]') as unknown;
      return Array.isArray(stored) ? (stored as BookingRequest[]) : [];
    } catch {
      return [];
    }
  }

  private saveBookings(bookings: readonly BookingRequest[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(bookings));
  }
}
