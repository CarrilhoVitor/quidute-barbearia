import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotificationService } from '../../core/services/notification.service';
import { BarberCatalogService, ManagedBarber } from '../../core/services/barber-catalog.service';
import { AdminApiService } from './admin-api.service';

@Component({
  selector: 'app-admin-page',
  imports: [FormsModule, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './admin.page.html',
  styleUrl: './admin.page.scss',
})
export class AdminPage {
  private readonly adminApi = inject(AdminApiService);
  private readonly notification = inject(NotificationService);
  private readonly barberCatalog = inject(BarberCatalogService);

  readonly weeklyMovement = this.adminApi.getWeeklyMovement();
  readonly chartMaximum = Math.ceil(
    Math.max(...this.weeklyMovement.flatMap((item) => [item.value, item.previousValue])) / 10,
  ) * 10;
  readonly chartScale = [this.chartMaximum, this.chartMaximum * 0.75, this.chartMaximum * 0.5, this.chartMaximum * 0.25, 0];
  readonly weeklyTotal = this.weeklyMovement.reduce((total, item) => total + item.value, 0);
  readonly previousWeeklyTotal = this.weeklyMovement.reduce(
    (total, item) => total + item.previousValue,
    0,
  );
  readonly weeklyGrowth = Math.round(
    ((this.weeklyTotal - this.previousWeeklyTotal) / this.previousWeeklyTotal) * 100,
  );
  readonly dailyAverage = Math.round(this.weeklyTotal / this.weeklyMovement.length);
  readonly peakDay = this.weeklyMovement.reduce((peak, item) =>
    item.value > peak.value ? item : peak,
  );
  readonly barbers = signal<readonly ManagedBarber[]>(this.barberCatalog.getAll());
  readonly barberSearch = signal('');
  readonly filteredBarbers = computed(() => {
    const term = this.barberSearch().trim().toLocaleLowerCase('pt-BR');
    return term
      ? this.barbers().filter((barber) => `${barber.name} ${barber.specialty}`.toLocaleLowerCase('pt-BR').includes(term))
      : this.barbers();
  });
  barberManagerOpen = false;
  barberFormOpen = false;
  editingBarber: ManagedBarber = this.blankBarber();

  chartHeight(value: number): number {
    return (value / this.chartMaximum) * 100;
  }

  openBarberManager(): void {
    this.barberManagerOpen = true;
  }

  closeBarberManager(): void {
    this.barberManagerOpen = false;
    this.barberFormOpen = false;
  }

  newBarber(): void {
    this.editingBarber = this.blankBarber();
    this.barberFormOpen = true;
  }

  editBarber(barber: ManagedBarber): void {
    this.editingBarber = { ...barber };
    this.barberFormOpen = true;
  }

  saveBarber(): void {
    const name = this.editingBarber.name.trim();
    const specialty = this.editingBarber.specialty.trim();
    if (name.length < 2 || specialty.length < 3 || !this.editingBarber.phone.trim()) {
      this.notification.show('Preencha nome, especialidade e telefone.');
      return;
    }
    const isNew = !this.editingBarber.id;
    const images = Array.from({ length: 5 }, (_, index) => `assets/barbers/barber-${index + 1}.webp`);
    const saved: ManagedBarber = {
      ...this.editingBarber,
      id: this.editingBarber.id || crypto.randomUUID(),
      name,
      specialty,
      image: this.editingBarber.image || images[this.barbers().length % images.length],
    };
    this.barberCatalog.save(saved);
    this.refreshBarbers();
    this.barberFormOpen = false;
    this.notification.show(isNew ? 'Barbeiro cadastrado.' : 'Dados do barbeiro atualizados.');
  }

  toggleBarber(barber: ManagedBarber): void {
    this.barberCatalog.save({ ...barber, active: !barber.active });
    this.refreshBarbers();
    this.notification.show(barber.active ? 'Barbeiro desativado dos agendamentos.' : 'Barbeiro ativado.');
  }

  removeBarber(barber: ManagedBarber): void {
    if (!confirm(`Remover ${barber.name} da equipe?`)) return;
    this.barberCatalog.remove(barber.id);
    this.refreshBarbers();
    this.notification.show('Barbeiro removido.');
  }

  private refreshBarbers(): void {
    this.barbers.set(this.barberCatalog.getAll());
  }

  private blankBarber(): ManagedBarber {
    return { id: '', name: '', specialty: '', image: '', phone: '', workStart: '09:00', workEnd: '18:00', active: true };
  }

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
