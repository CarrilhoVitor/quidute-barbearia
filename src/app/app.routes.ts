import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'inicio',
    title: 'Quidute Barber Shop',
    loadComponent: () => import('./features/home/home.page').then((page) => page.HomePage),
  },
  {
    path: 'agendar',
    title: 'Agendar | Quidute Barber Shop',
    loadComponent: () => import('./features/booking/booking.page').then((page) => page.BookingPage),
  },
  {
    path: 'minhas-reservas',
    title: 'Minhas reservas | Quidute Barber Shop',
    loadComponent: () =>
      import('./features/customer/customer-bookings.page').then((page) => page.CustomerBookingsPage),
  },
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: '**', redirectTo: 'inicio' },
];
