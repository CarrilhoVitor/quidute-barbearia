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

  exportReport(): void {
    const rows = ['Dia,Agendamentos', ...this.weeklyMovement.map((item) => `${item.label},${item.value}`)];
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'movimento-semanal-quidute.csv';
    link.click();
    URL.revokeObjectURL(url);
    this.notification.show('Relatório exportado em CSV.');
  }

  notify(message: string): void {
    this.notification.show(message);
  }
}
