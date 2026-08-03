import { Injectable } from '@angular/core';
import { BarberService } from '../../core/models/service.model';

@Injectable({ providedIn: 'root' })
export class ServiceCatalogService {
  private readonly storageKey = 'quidute-barber-services';
  private readonly defaults: readonly BarberService[] = [
    { id: 'corte-tradicional', name: 'Corte tradicional', description: 'Tesoura e máquina com acabamento', duration: 45, price: 55, icon: 'content_cut' },
    { id: 'barba-completa', name: 'Barba completa', description: 'Toalha quente, navalha e hidratação', duration: 35, price: 40, icon: 'face_3' },
    { id: 'corte-barba', name: 'Corte + barba', description: 'Experiência completa Quidute', duration: 75, price: 85, icon: 'auto_awesome' },
    { id: 'pezinho', name: 'Pezinho', description: 'Contorno e acabamento rápido', duration: 20, price: 25, icon: 'electric_bolt' },
  ];

  // Ponto único para substituir os dados locais por uma requisição HTTP futura.
  getServices(): readonly BarberService[] {
    try {
      const stored = JSON.parse(localStorage.getItem(this.storageKey) ?? 'null') as unknown;
      return Array.isArray(stored) ? (stored as BarberService[]) : this.defaults;
    } catch { return this.defaults; }
  }

  save(service: BarberService): void {
    const services = this.getServices();
    const next = services.some((item) => item.id === service.id)
      ? services.map((item) => item.id === service.id ? service : item)
      : [...services, service];
    localStorage.setItem(this.storageKey, JSON.stringify(next));
  }

  remove(id: string): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.getServices().filter((item) => item.id !== id)));
  }

  findById(id: string | null): BarberService | undefined {
    return this.getServices().find((service) => service.id === id);
  }
}
