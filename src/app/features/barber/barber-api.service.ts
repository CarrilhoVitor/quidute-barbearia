import { inject, Injectable } from '@angular/core';
import { BookingRequest } from '../../core/models/booking.model';
import { BookingApiService } from '../booking/booking-api.service';

export interface ManagedAppointment extends BookingRequest {
  id: string;
  source: 'customer' | 'demo';
}

@Injectable({ providedIn: 'root' })
export class BarberApiService {
  private readonly bookingApi = inject(BookingApiService);
  private readonly demoKey = 'quidute-barber-demo-schedule';

  getAppointments(date: string): readonly ManagedAppointment[] {
    const customer = this.bookingApi.getAll()
      .filter((item) => item.barber?.id === 'diego' && item.date === date)
      .map((item) => ({ ...item, id: item.id!, source: 'customer' as const }));
    return [...customer, ...this.readDemo().filter((item) => item.date === date)]
      .sort((a, b) => a.time.localeCompare(b.time));
  }

  cancel(item: ManagedAppointment): void {
    if (item.source === 'customer') this.bookingApi.cancel(item.id);
    else this.updateDemo(item.id, { status: 'cancelado' });
  }

  complete(item: ManagedAppointment): void {
    if (item.source === 'customer') this.bookingApi.complete(item.id);
    else this.updateDemo(item.id, { status: 'concluido' });
  }

  reschedule(item: ManagedAppointment, date: string, dateLabel: string, time: string): boolean {
    if (this.bookingApi.getUnavailableTimes(date, 'diego', item.source === 'customer' ? item.id : undefined).includes(time)) return false;
    if (item.source === 'customer') return this.bookingApi.reschedule(item.id, date, dateLabel, time);
    this.updateDemo(item.id, { date, dateLabel, time, status: 'confirmado' });
    return true;
  }

  private updateDemo(id: string, changes: Partial<ManagedAppointment>): void {
    localStorage.setItem(this.demoKey, JSON.stringify(this.readDemo().map((item) => item.id === id ? { ...item, ...changes } : item)));
  }

  private readDemo(): ManagedAppointment[] {
    try {
      const stored = JSON.parse(localStorage.getItem(this.demoKey) ?? 'null') as unknown;
      if (Array.isArray(stored)) return stored as ManagedAppointment[];
    } catch { /* usa a agenda inicial */ }
    const date = new Date(); date.setHours(12, 0, 0, 0);
    const value = date.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }).format(date);
    return [
      this.demo('demo-1', value, label, '09:00', 'Rafael Lima', '(11) 99876-4321', 'Corte tradicional', 55, 45),
      this.demo('demo-2', value, label, '10:30', 'Marcos Vinícius', '(11) 98765-1234', 'Corte + barba', 85, 75),
      this.demo('demo-3', value, label, '13:00', 'Pedro Alves', '(11) 97771-2020', 'Barba completa', 40, 35),
      this.demo('demo-4', value, label, '15:30', 'João Victor', '(11) 96662-1010', 'Corte tradicional', 55, 45),
    ];
  }

  private demo(id: string, date: string, dateLabel: string, time: string, name: string, phone: string, serviceName: string, price: number, duration: number): ManagedAppointment {
    return { id, source: 'demo', date, dateLabel, time, status: 'confirmado', customer: { name, phone }, barber: { id: 'diego', name: 'Diego', specialty: 'Cortes clássicos', image: 'assets/barbers/barber-1.webp' }, service: { id: serviceName.toLowerCase().replace(/\s/g, '-'), name: serviceName, description: '', duration, price, icon: 'content_cut' } };
  }
}
