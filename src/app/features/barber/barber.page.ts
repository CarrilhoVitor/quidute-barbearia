import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { BarberService } from '../../core/models/service.model';
import { NotificationService } from '../../core/services/notification.service';
import { formatCurrency } from '../../core/utils/currency';
import { BookingApiService } from '../booking/booking-api.service';
import { ServiceCatalogService } from '../home/service-catalog.service';
import { BarberApiService, ManagedAppointment } from './barber-api.service';
import { createId } from '../../core/utils/id';

@Component({ selector: 'app-barber-page', imports: [FormsModule, MatButtonModule, MatIconModule], templateUrl: './barber.page.html' })
export class BarberPage {
  private readonly barberApi = inject(BarberApiService);
  private readonly bookingApi = inject(BookingApiService);
  private readonly catalog = inject(ServiceCatalogService);
  private readonly notification = inject(NotificationService);
  readonly currency = formatCurrency;
  readonly selectedDate = signal(this.isoDate(0));
  readonly appointments = signal<readonly ManagedAppointment[]>([]);
  readonly services = signal<readonly BarberService[]>(this.catalog.getServices());
  readonly selected = signal<ManagedAppointment | null>(null);
  readonly panel = signal<'details' | 'reschedule' | 'block' | 'services' | null>(null);
  readonly dates = Array.from({ length: 10 }, (_, index) => ({ value: this.isoDate(index), label: this.dateLabel(this.isoDate(index), index) }));
  readonly times = Array.from({ length: 18 }, (_, index) => `${String(9 + Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`);
  readonly activeAppointments = computed(() => this.appointments().filter((item) => item.status !== 'cancelado'));
  readonly blockedTimes = signal<readonly string[]>([]);
  editingService: BarberService = this.blankService();

  constructor() { this.refresh(); }

  chooseDate(value: string): void { this.selectedDate.set(value); this.selected.set(null); this.panel.set(null); this.refresh(); }
  chooseModalDate(value: string): void { this.selectedDate.set(value); this.refresh(); }
  open(item: ManagedAppointment): void { this.selected.set(item); this.panel.set('details'); }
  show(panel: 'reschedule' | 'block' | 'services'): void { this.panel.set(panel); if (panel === 'services') this.editingService = this.blankService(); }
  closePanel(): void { this.panel.set(null); this.selected.set(null); }

  complete(item: ManagedAppointment): void { this.barberApi.complete(item); this.refresh(); this.closePanel(); this.notification.show('Atendimento marcado como concluído.'); }
  cancel(item: ManagedAppointment): void { if (!confirm(`Cancelar o agendamento de ${item.customer.name}?`)) return; this.barberApi.cancel(item); this.refresh(); this.closePanel(); this.notification.show('Agendamento cancelado e horário liberado para clientes.'); }
  remind(item: ManagedAppointment): void { this.notification.show(`Lembrete enviado para ${item.customer.name} em ${item.customer.phone}.`); }
  reschedule(time: string): void {
    const item = this.selected(); if (!item) return;
    const date = this.dates.find((entry) => entry.value === this.selectedDate())!;
    if (!this.barberApi.reschedule(item, date.value, date.label, time)) { this.notification.show('Horário indisponível.'); return; }
    this.refresh(); this.closePanel(); this.notification.show('Agendamento reagendado; a agenda do cliente também foi atualizada.');
  }
  unavailable(time: string): boolean { return this.bookingApi.getUnavailableTimes(this.selectedDate(), 'diego', this.selected()?.id).includes(time); }
  isScheduled(time: string): boolean {
    return this.appointments().some((item) => item.time === time && item.status !== 'cancelado');
  }
  toggleBlock(time: string): void {
    const blocked = !this.blockedTimes().includes(time);
    if (blocked && this.isScheduled(time)) {
      this.notification.show('Este horário já possui um cliente agendado e não pode ser bloqueado.');
      return;
    }
    this.bookingApi.setBlocked(this.selectedDate(), 'diego', time, blocked);
    this.refreshBlocked();
    this.notification.show(blocked ? `${time} bloqueado para novos clientes.` : `${time} liberado para agendamentos.`);
  }
  editService(service: BarberService): void { this.editingService = { ...service }; }
  saveService(): void {
    if (!this.editingService.name.trim() || this.editingService.duration < 5 || this.editingService.price < 0) { this.notification.show('Preencha nome, duração e preço válidos.'); return; }
    const service = { ...this.editingService, id: this.editingService.id || createId(), name: this.editingService.name.trim() };
    this.catalog.save(service); this.services.set(this.catalog.getServices()); this.editingService = this.blankService(); this.notification.show('Serviço salvo e disponibilizado no fluxo do cliente.');
  }
  removeService(service: BarberService): void { if (!confirm(`Remover ${service.name}?`)) return; this.catalog.remove(service.id); this.services.set(this.catalog.getServices()); }
  phoneHref(phone: string): string { return `https://wa.me/55${phone.replace(/\D/g, '')}`; }

  private refresh(): void { this.appointments.set(this.barberApi.getAppointments(this.selectedDate())); this.refreshBlocked(); }
  private refreshBlocked(): void { this.blockedTimes.set(this.bookingApi.getBlockedTimes(this.selectedDate(), 'diego')); }
  private blankService(): BarberService { return { id: '', name: '', description: '', duration: 30, price: 0, icon: 'content_cut' }; }
  private isoDate(offset: number): string { const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() + offset); return date.toISOString().slice(0, 10); }
  private dateLabel(value: string, index = -1): string { const date = new Date(`${value}T12:00:00`); const text = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).format(date).replace(/\./g, ''); return index === 0 ? `Hoje, ${text.split(',').pop()?.trim()}` : text; }
}
