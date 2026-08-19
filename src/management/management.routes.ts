import { Routes } from '@angular/router';
import { managementAuthGuard } from './auth/management-auth.guard';

export const managementRoutes: Routes = [
  {
    path: 'login',
    title: 'Login da gestão | Quidute',
    loadComponent: () => import('./login/management-login.page').then((page) => page.ManagementLoginPage),
  },
  {
    path: 'admin',
    title: 'Administração | Quidute',
    canActivate: [managementAuthGuard],
    loadComponent: () => import('../app/features/admin/admin.page').then((page) => page.AdminPage),
  },
  {
    path: 'barbeiro',
    title: 'Área do barbeiro | Quidute',
    canActivate: [managementAuthGuard],
    loadComponent: () => import('../app/features/barber/barber.page').then((page) => page.BarberPage),
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
