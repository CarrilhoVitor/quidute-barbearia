import { Injectable } from '@angular/core';
import { BarberService } from '../../core/models/service.model';

@Injectable({ providedIn: 'root' })
export class ServiceCatalogService {
  // Ponto único para substituir os dados locais por uma requisição HTTP futura.
  getServices(): readonly BarberService[] {
    return [
      { id: 'corte-tradicional', name: 'Corte tradicional', description: 'Tesoura e máquina com acabamento', duration: 45, price: 55, icon: 'content_cut' },
      { id: 'barba-completa', name: 'Barba completa', description: 'Toalha quente, navalha e hidratação', duration: 35, price: 40, icon: 'face_3' },
      { id: 'corte-barba', name: 'Corte + barba', description: 'Experiência completa Quidute', duration: 75, price: 85, icon: 'auto_awesome' },
      { id: 'pezinho', name: 'Pezinho', description: 'Contorno e acabamento rápido', duration: 20, price: 25, icon: 'electric_bolt' },
    ];
  }

  findById(id: string | null): BarberService | undefined {
    return this.getServices().find((service) => service.id === id);
  }
}
