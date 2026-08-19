import { Component, signal, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [MatButtonModule, MatIconModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  encapsulation: ViewEncapsulation.None,
})
export class App {
  readonly menuOpen = signal(false);
  readonly currentYear = new Date().getFullYear();
  readonly managementAppUrl = this.resolveManagementAppUrl();

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  private resolveManagementAppUrl(): string {
    const url = new URL(window.location.origin);
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      url.port = '4201';
    }
    url.pathname = '/gestao/';
    return url.toString();
  }
}
