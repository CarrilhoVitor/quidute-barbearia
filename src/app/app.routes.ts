import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'inicio',
    title: 'Oudute Barber Shop',
    loadComponent: () => import('./features/home/home.page').then((page) => page.HomePage),
  },
  {
    path: 'agendar',
    title: 'Agendar | Oudute Barber Shop',
    loadComponent: () => import('./features/booking/booking.page').then((page) => page.BookingPage),
  },
  {
    path: 'barbeiro',
    title: 'Área do barbeiro | Oudute',
    loadComponent: () => import('./features/barber/barber.page').then((page) => page.BarberPage),
  },
  {
    path: 'admin',
    title: 'Administração | Oudute',
    loadComponent: () => import('./features/admin/admin.page').then((page) => page.AdminPage),
  },
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: '**', redirectTo: 'inicio' },
];
