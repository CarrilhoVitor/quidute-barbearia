import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { BookingRequest } from '../../core/models/booking.model';

@Injectable({ providedIn: 'root' })
export class BookingApiService {
  // Esta classe concentra o contrato com o backend de agendamentos.
  create(request: BookingRequest): Observable<BookingRequest> {
    return of(request);
  }
}
