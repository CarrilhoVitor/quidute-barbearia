import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService } from '../../core/services/notification.service';
import { AdminApiService } from './admin-api.service';

@Component({
  selector: 'app-admin-page',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './admin.page.html',
})
export class AdminPage {
  private readonly adminApi = inject(AdminApiService);
  private readonly notification = inject(NotificationService);

  readonly weeklyMovement = this.adminApi.getWeeklyMovement();

  notify(message: string): void {
    this.notification.show(message);
  }
}
