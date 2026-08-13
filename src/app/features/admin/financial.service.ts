import { Injectable } from '@angular/core';
import { BookingRequest } from '../../core/models/booking.model';

export type FinancialType = 'receita' | 'despesa';
export type PaymentMethod = 'pix' | 'dinheiro' | 'cartao' | 'transferencia' | 'outro';

export interface FinancialEntry {
  id: string;
  type: FinancialType;
  description: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
  source: 'manual' | 'agendamento';
  bookingId?: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class FinancialService {
  private readonly storageKey = 'quidute-financial-entries';

  getLedger(bookings: readonly BookingRequest[]): readonly FinancialEntry[] {
    const automatic = bookings
      .filter((booking) => booking.id && booking.status === 'concluido')
      .map((booking): FinancialEntry => ({
        id: `booking-${booking.id}`,
        type: 'receita',
        description: `${booking.service.name} — ${booking.customer.name}`,
        category: 'Atendimentos',
        amount: booking.service.price,
        date: booking.date,
        paymentMethod: 'outro',
        source: 'agendamento',
        bookingId: booking.id,
        createdAt: booking.createdAt ?? `${booking.date}T${booking.time}:00`,
      }));
    return [...automatic, ...this.readManual()].sort((a, b) =>
      `${b.date}${b.createdAt}`.localeCompare(`${a.date}${a.createdAt}`),
    );
  }

  save(entry: FinancialEntry): void {
    if (entry.source !== 'manual') return;
    const entries = this.readManual();
    const next = entries.some((item) => item.id === entry.id)
      ? entries.map((item) => item.id === entry.id ? entry : item)
      : [...entries, entry];
    localStorage.setItem(this.storageKey, JSON.stringify(next));
  }

  remove(id: string): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.readManual().filter((item) => item.id !== id)));
  }

  private readManual(): FinancialEntry[] {
    try {
      const stored = JSON.parse(localStorage.getItem(this.storageKey) ?? '[]') as unknown;
      return Array.isArray(stored) ? stored as FinancialEntry[] : [];
    } catch { return []; }
  }
}
