import { Injectable } from '@angular/core';
import { Barber } from '../models/barber.model';

export interface ManagedBarber extends Barber {
  phone: string;
  workStart: string;
  workEnd: string;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class BarberCatalogService {
  private readonly storageKey = 'quidute-demo-barbers';
  private readonly defaults: readonly ManagedBarber[] = [
    { id: 'diego', name: 'Diego', specialty: 'Cortes clássicos', image: 'assets/barbers/barber-1.webp', phone: '(11) 99941-1201', workStart: '09:00', workEnd: '18:00', active: true },
    { id: 'lucas', name: 'Lucas', specialty: 'Barba e acabamento', image: 'assets/barbers/barber-2.webp', phone: '(11) 99942-1202', workStart: '10:00', workEnd: '19:00', active: true },
    { id: 'rafael', name: 'Rafael', specialty: 'Cortes modernos', image: 'assets/barbers/barber-3.webp', phone: '(11) 99943-1203', workStart: '09:00', workEnd: '18:00', active: true },
    { id: 'andre', name: 'André', specialty: 'Visagismo', image: 'assets/barbers/barber-4.webp', phone: '(11) 99944-1204', workStart: '11:00', workEnd: '20:00', active: true },
    { id: 'marcos', name: 'Marcos', specialty: 'Corte e barba', image: 'assets/barbers/barber-5.webp', phone: '(11) 99945-1205', workStart: '09:00', workEnd: '18:00', active: false },
  ];

  getAll(): readonly ManagedBarber[] {
    try {
      const stored = JSON.parse(localStorage.getItem(this.storageKey) ?? 'null') as unknown;
      return Array.isArray(stored) ? (stored as ManagedBarber[]) : this.defaults;
    } catch {
      return this.defaults;
    }
  }

  getActive(): readonly Barber[] {
    return this.getAll().filter((barber) => barber.active);
  }

  save(barber: ManagedBarber): void {
    const barbers = this.getAll();
    const exists = barbers.some((item) => item.id === barber.id);
    this.persist(exists ? barbers.map((item) => item.id === barber.id ? barber : item) : [...barbers, barber]);
  }

  remove(id: string): void {
    this.persist(this.getAll().filter((barber) => barber.id !== id));
  }

  private persist(barbers: readonly ManagedBarber[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(barbers));
  }
}
