import { BarberService } from './service.model';

export interface BookingRequest {
  service: BarberService;
  date: string;
  time: string;
}
