import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: 'login', loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent) },
    { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [authGuard] },
    { path: 'tracker', loadComponent: () => import('./pages/tracker/tracker.component').then(m => m.TrackerComponent), canActivate: [authGuard] },
    { path: 'tracker/:id', loadComponent: () => import('./pages/job-detail/job-detail.component').then(m => m.JobDetailComponent), canActivate: [authGuard] },
    { path: 'discover', loadComponent: () => import('./pages/discover/discover.component').then(m => m.DiscoverComponent), canActivate: [authGuard] },
    { path: 'profile', loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent), canActivate: [authGuard] },
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: '**', redirectTo: 'dashboard' }
];
