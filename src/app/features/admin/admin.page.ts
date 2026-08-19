import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotificationService } from '../../core/services/notification.service';
import { BarberCatalogService, ManagedBarber } from '../../core/services/barber-catalog.service';
import { BarberService } from '../../core/models/service.model';
import { formatCurrency } from '../../core/utils/currency';
import { ServiceCatalogService } from '../home/service-catalog.service';
import { BookingRequest } from '../../core/models/booking.model';
import { BookingApiService } from '../booking/booking-api.service';
import { AdminApiService } from './admin-api.service';
import { FinancialEntry, FinancialService } from './financial.service';
import { createId } from '../../core/utils/id';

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
  private readonly serviceCatalog = inject(ServiceCatalogService);
  private readonly bookingApi = inject(BookingApiService);
  private readonly financialService = inject(FinancialService);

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
  readonly services = signal<readonly BarberService[]>(this.serviceCatalog.getServices());
  readonly serviceSearch = signal('');
  readonly filteredServices = computed(() => {
    const term = this.serviceSearch().trim().toLocaleLowerCase('pt-BR');
    return term
      ? this.services().filter((service) =>
          `${service.name} ${service.description}`.toLocaleLowerCase('pt-BR').includes(term),
        )
      : this.services();
  });
  readonly currency = formatCurrency;
  readonly bookings = signal<readonly BookingRequest[]>(this.bookingApi.getAll());
  readonly bookingSearch = signal('');
  readonly bookingStatus = signal<'todos' | 'confirmado' | 'concluido' | 'cancelado'>('todos');
  readonly bookingDate = signal('');
  readonly filteredBookings = computed(() => {
    const search = this.bookingSearch().trim().toLocaleLowerCase('pt-BR');
    return this.bookings().filter((booking) =>
      (!search || `${booking.customer.name} ${booking.customer.phone} ${booking.barber.name} ${booking.service.name}`.toLocaleLowerCase('pt-BR').includes(search)) &&
      (this.bookingStatus() === 'todos' || booking.status === this.bookingStatus()) &&
      (!this.bookingDate() || booking.date === this.bookingDate()),
    );
  });
  readonly confirmedBookings = computed(() => this.bookings().filter((item) => item.status === 'confirmado').length);
  readonly completedRevenue = computed(() => this.bookings().filter((item) => item.status === 'concluido').reduce((total, item) => total + item.service.price, 0));
  readonly financialEntries = signal<readonly FinancialEntry[]>(this.financialService.getLedger(this.bookings()));
  readonly financialMonth = signal(new Date().toISOString().slice(0, 7));
  readonly financialType = signal<'todos' | 'receita' | 'despesa'>('todos');
  readonly periodFinancialEntries = computed(() => this.financialEntries().filter((entry) =>
    !this.financialMonth() || entry.date.startsWith(this.financialMonth()),
  ));
  readonly filteredFinancialEntries = computed(() => this.periodFinancialEntries().filter((entry) =>
    this.financialType() === 'todos' || entry.type === this.financialType(),
  ));
  readonly financialIncome = computed(() => this.periodFinancialEntries().filter((entry) => entry.type === 'receita').reduce((sum, entry) => sum + entry.amount, 0));
  readonly financialExpenses = computed(() => this.periodFinancialEntries().filter((entry) => entry.type === 'despesa').reduce((sum, entry) => sum + entry.amount, 0));
  readonly financialBalance = computed(() => this.financialIncome() - this.financialExpenses());
  barberManagerOpen = false;
  barberFormOpen = false;
  editingBarber: ManagedBarber = this.blankBarber();
  serviceManagerOpen = false;
  serviceFormOpen = false;
  editingService: BarberService = this.blankService();
  bookingManagerOpen = false;
  financialManagerOpen = false;
  financialFormOpen = false;
  editingFinancialEntry: FinancialEntry = this.blankFinancialEntry();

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
      id: this.editingBarber.id || createId(),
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

  openServiceManager(): void { this.serviceManagerOpen = true; }

  closeServiceManager(): void {
    this.serviceManagerOpen = false;
    this.serviceFormOpen = false;
  }

  newService(): void {
    this.editingService = this.blankService();
    this.serviceFormOpen = true;
  }

  editService(service: BarberService): void {
    this.editingService = { ...service };
    this.serviceFormOpen = true;
  }

  saveService(): void {
    const name = this.editingService.name.trim();
    const description = this.editingService.description.trim();
    const duration = Number(this.editingService.duration);
    const price = Number(this.editingService.price);
    if (name.length < 3 || description.length < 5 || duration < 10 || price <= 0) {
      this.notification.show('Informe nome, descrição, duração e preço válidos.');
      return;
    }
    const isNew = !this.editingService.id;
    this.serviceCatalog.save({
      ...this.editingService,
      id: this.editingService.id || createId(),
      name, description, duration, price,
      icon: this.editingService.icon.trim() || 'content_cut',
    });
    this.services.set(this.serviceCatalog.getServices());
    this.serviceFormOpen = false;
    this.notification.show(isNew ? 'Serviço cadastrado.' : 'Serviço atualizado.');
  }

  removeService(service: BarberService): void {
    if (!confirm(`Remover ${service.name} do catálogo?`)) return;
    this.serviceCatalog.remove(service.id);
    this.services.set(this.serviceCatalog.getServices());
    this.notification.show('Serviço removido do catálogo.');
  }

  private blankService(): BarberService {
    return { id: '', name: '', description: '', duration: 45, price: 50, icon: 'content_cut' };
  }

  openBookingManager(): void { this.refreshBookings(); this.bookingManagerOpen = true; }
  closeBookingManager(): void { this.bookingManagerOpen = false; }
  completeBooking(booking: BookingRequest): void {
    if (!booking.id) return;
    this.bookingApi.complete(booking.id); this.refreshBookings();
    this.notification.show('Atendimento marcado como concluído.');
  }
  cancelBooking(booking: BookingRequest): void {
    if (!booking.id || !confirm(`Cancelar o agendamento de ${booking.customer.name}?`)) return;
    this.bookingApi.cancel(booking.id); this.refreshBookings();
    this.notification.show('Agendamento cancelado e horário liberado.');
  }
  clearBookingFilters(): void { this.bookingSearch.set(''); this.bookingStatus.set('todos'); this.bookingDate.set(''); }
  private refreshBookings(): void { this.bookings.set(this.bookingApi.getAll()); this.refreshFinancial(); }

  openFinancialManager(): void { this.refreshFinancial(); this.financialManagerOpen = true; }
  closeFinancialManager(): void { this.financialManagerOpen = false; this.financialFormOpen = false; }
  newFinancialEntry(type: 'receita' | 'despesa' = 'despesa'): void {
    this.editingFinancialEntry = { ...this.blankFinancialEntry(), type };
    this.financialFormOpen = true;
  }
  editFinancialEntry(entry: FinancialEntry): void {
    if (entry.source !== 'manual') return;
    this.editingFinancialEntry = { ...entry };
    this.financialFormOpen = true;
  }
  saveFinancialEntry(): void {
    const entry = this.editingFinancialEntry;
    const amount = Number(entry.amount);
    if (entry.description.trim().length < 3 || !entry.category || !entry.date || amount <= 0) {
      this.notification.show('Preencha descrição, categoria, data e valor válidos.'); return;
    }
    this.financialService.save({ ...entry, id: entry.id || createId(), amount, description: entry.description.trim() });
    this.refreshFinancial(); this.financialFormOpen = false;
    this.notification.show('Lançamento financeiro salvo.');
  }
  removeFinancialEntry(entry: FinancialEntry): void {
    if (entry.source !== 'manual' || !confirm(`Excluir o lançamento “${entry.description}”?`)) return;
    this.financialService.remove(entry.id); this.refreshFinancial();
    this.notification.show('Lançamento excluído.');
  }
  exportFinancialReport(): void {
    const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const rows = [['Data','Tipo','Descrição','Categoria','Forma de pagamento','Valor','Origem'].join(','), ...this.filteredFinancialEntries().map((entry) => [entry.date,entry.type,entry.description,entry.category,entry.paymentMethod,entry.amount,entry.source].map(escape).join(','))];
    this.downloadCsv(rows, `financeiro-${this.financialMonth() || 'completo'}.csv`);
    this.notification.show('Relatório financeiro exportado.');
  }
  private refreshFinancial(): void { this.financialEntries.set(this.financialService.getLedger(this.bookings())); }
  private blankFinancialEntry(): FinancialEntry {
    return { id: '', type: 'despesa', description: '', category: 'Custos operacionais', amount: 0, date: new Date().toISOString().slice(0, 10), paymentMethod: 'pix', source: 'manual', createdAt: new Date().toISOString() };
  }
  private downloadCsv(rows: readonly string[], filename: string): void {
    const url = URL.createObjectURL(new Blob(['\ufeff', rows.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
  }

  exportReport(): void {
    const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['Data', 'Hora', 'Cliente', 'Telefone', 'Barbeiro', 'Serviço', 'Valor', 'Status'].join(','),
      ...this.bookings().map((item) => [item.date, item.time, item.customer.name, item.customer.phone, item.barber.name, item.service.name, item.service.price, item.status].map(escape).join(',')),
    ];
    this.downloadCsv(rows, 'agendamentos-quidute.csv');
    this.notification.show('Relatório exportado em CSV.');
  }

  notify(message: string): void {
    this.notification.show(message);
  }
}
