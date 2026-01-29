import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'facebook', pathMatch: 'full' },
    {
        path: 'facebook',
        loadComponent: () => import('./pages/facebook/facebook.component').then(m => m.FacebookComponent)
    },
    {
        path: 'telegram',
        loadComponent: () => import('./pages/telegram/telegram.component').then(m => m.TelegramComponent)
    },
    {
        path: 'content',
        loadComponent: () => import('./pages/content/content.component').then(m => m.ContentComponent)
    },
    {
        path: 'media',
        loadComponent: () => import('./pages/media/media.component').then(m => m.MediaComponent)
    }
];
