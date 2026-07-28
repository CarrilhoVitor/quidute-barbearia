export interface Appointment {
  time: string;
  customer: string;
  service: string;
  status: 'confirmado' | 'aguardando';
  initials: string;
}
