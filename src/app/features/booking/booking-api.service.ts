import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { BookingRequest } from '../../core/models/booking.model';
import { createId } from '../../core/utils/id';

@Injectable({ providedIn: 'root' })
export class BookingApiService {
  private readonly storageKey = 'quidute-demo-bookings';
  private readonly blockedKey = 'quidute-blocked-slots';

  // Persistência local para a demonstração. A interface permanece pronta para uma futura API HTTP.
  create(request: BookingRequest): Observable<BookingRequest> {
    const bookings = this.readBookings();
    const hasConflict = this.isBlocked(request.date, request.barber.id, request.time) || bookings.some(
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
      id: createId(),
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

  getUnavailableTimes(date: string, barberId: string, ignoredBookingId?: string): readonly string[] {
    return [...new Set([...this.getBookedTimes(date, barberId, ignoredBookingId), ...this.getBlockedTimes(date, barberId)])];
  }

  getBlockedTimes(date: string, barberId: string): readonly string[] {
    return this.readBlocked().filter((slot) => slot.date === date && slot.barberId === barberId).map((slot) => slot.time);
  }

  setBlocked(date: string, barberId: string, time: string, blocked: boolean): void {
    const slots = this.readBlocked().filter((slot) => !(slot.date === date && slot.barberId === barberId && slot.time === time));
    localStorage.setItem(this.blockedKey, JSON.stringify(blocked ? [...slots, { date, barberId, time }] : slots));
  }

  complete(id: string): void {
    this.saveBookings(this.readBookings().map((booking) => booking.id === id ? { ...booking, status: 'concluido' as const } : booking));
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
    if (!current?.barber || this.getUnavailableTimes(date, current.barber.id, id).includes(time)) {
      return false;
    }

    this.saveBookings(
      bookings.map((booking) =>
        booking.id === id ? { ...booking, date, dateLabel, time, status: 'confirmado' as const } : booking,
      ),
    );
    return true;
  }

  private isBlocked(date: string, barberId: string, time: string): boolean {
    return this.getBlockedTimes(date, barberId).includes(time);
  }

  private readBlocked(): { date: string; barberId: string; time: string }[] {
    try {
      const stored = JSON.parse(localStorage.getItem(this.blockedKey) ?? '[]') as unknown;
      return Array.isArray(stored) ? stored as { date: string; barberId: string; time: string }[] : [];
    } catch { return []; }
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
