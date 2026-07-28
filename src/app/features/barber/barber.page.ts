import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService } from '../../core/services/notification.service';
import { BarberApiService } from './barber-api.service';

@Component({
  selector: 'app-barber-page',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './barber.page.html',
})
export class BarberPage {
  private readonly barberApi = inject(BarberApiService);
  private readonly notification = inject(NotificationService);

  readonly appointments = this.barberApi.getTodayAppointments();

  notify(message: string): void {
    this.notification.show(message);
  }
}
