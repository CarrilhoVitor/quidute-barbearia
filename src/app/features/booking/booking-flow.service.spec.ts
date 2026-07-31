import { TestBed } from '@angular/core/testing';
import { BarberService } from '../../core/models/service.model';
import { BookingFlowService } from './booking-flow.service';

describe('BookingFlowService', () => {
  let flow: BookingFlowService;
  const service: BarberService = {
    id: 'corte',
    name: 'Corte',
    description: 'Corte tradicional',
    duration: 45,
    price: 55,
    icon: 'content_cut',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [BookingFlowService] });
    flow = TestBed.inject(BookingFlowService);
  });

  it('avança pela seleção de data e serviço', () => {
    flow.selectedDate.set('2026-07-30');
    flow.selectService(service);
    expect(flow.step()).toBe(5);
  });

  it('limpa todos os dados ao reiniciar', () => {
    flow.selectedDate.set('2026-07-30');
    flow.selectTime('09:00');
    flow.selectService(service);
    flow.reset();

    expect(flow.step()).toBe(1);
    expect(flow.selectedService()).toBeNull();
    expect(flow.selectedBarber()).toBeNull();
    expect(flow.selectedDate()).toBe('');
    expect(flow.selectedTime()).toBe('');
  });
});
