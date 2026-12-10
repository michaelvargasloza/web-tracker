import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'main',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./main/main.component').then((m) => m.MainComponent),
  },
  { path: '**', redirectTo: '/login' },
];
