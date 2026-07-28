import { Injectable } from '@angular/core';
import { Appointment } from '../../core/models/appointment.model';

@Injectable({ providedIn: 'root' })
export class BarberApiService {
  // Fonte de dados isolada para futura troca por HttpClient.
  getTodayAppointments(): readonly Appointment[] {
    return [
      { time: '09:00', customer: 'Rafael Lima', service: 'Corte tradicional', status: 'confirmado', initials: 'RL' },
      { time: '10:30', customer: 'Marcos Vinícius', service: 'Corte + barba', status: 'confirmado', initials: 'MV' },
      { time: '13:00', customer: 'Pedro Alves', service: 'Barba completa', status: 'aguardando', initials: 'PA' },
      { time: '15:30', customer: 'João Victor', service: 'Corte tradicional', status: 'confirmado', initials: 'JV' },
    ];
  }
}
