import { BarberService } from './service.model';
import { Barber } from './barber.model';

export interface BookingRequest {
  id?: string;
  service: BarberService;
  barber: Barber;
  date: string;
  dateLabel: string;
  time: string;
  status?: 'confirmado' | 'cancelado' | 'concluido';
  createdAt?: string;
  customer: {
    name: string;
    phone: string;
  };
}
