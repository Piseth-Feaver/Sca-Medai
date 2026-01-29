import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Sca-Media');

  menuItems = [
    { label: 'Facebook', route: '/facebook', icon: 'facebook' },
    { label: 'Telegram', route: '/telegram', icon: 'send' },
    { label: 'Content', route: '/content', icon: 'calendar' },
    { label: 'Media', route: '/media', icon: 'image' }
  ];
}
