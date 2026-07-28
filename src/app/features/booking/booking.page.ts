import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BarberService } from '../../core/models/service.model';
import { NotificationService } from '../../core/services/notification.service';
import { formatCurrency } from '../../core/utils/currency';
import { ServiceCatalogService } from '../home/service-catalog.service';
import { BookingApiService } from './booking-api.service';
import { BookingFlowService } from './booking-flow.service';

@Component({
  selector: 'app-booking-page',
  imports: [MatButtonModule, MatIconModule, MatProgressBarModule, RouterLink],
  templateUrl: './booking.page.html',
  providers: [BookingFlowService],
})
export class BookingPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalog = inject(ServiceCatalogService);
  private readonly bookingApi = inject(BookingApiService);
  private readonly notification = inject(NotificationService);

  readonly flow = inject(BookingFlowService);
  readonly services = this.catalog.getServices();
  readonly dates = ['Hoje, 27 jul', 'Amanhã, 28 jul', 'Qua, 29 jul', 'Qui, 30 jul'];
  readonly times = ['09:00', '10:30', '13:00', '14:30', '16:00', '17:30'];
  readonly currency = formatCurrency;

  ngOnInit(): void {
    const service = this.catalog.findById(this.route.snapshot.queryParamMap.get('servico'));
    if (service) this.flow.selectService(service);
  }

  chooseService(service: BarberService): void {
    this.flow.selectService(service);
  }

  confirmBooking(): void {
    const service = this.flow.selectedService();
    if (!service || !this.flow.selectedTime()) return;

    this.bookingApi.create({
      service,
      date: this.flow.selectedDate(),
      time: this.flow.selectedTime(),
    }).subscribe({
      next: () => {
        this.notification.show('Horário reservado! Enviamos a confirmação para você.', 5000);
        this.flow.reset();
        void this.router.navigate(['/inicio']);
      },
      error: () => this.notification.show('Não foi possível reservar. Tente novamente.'),
    });
  }
}
