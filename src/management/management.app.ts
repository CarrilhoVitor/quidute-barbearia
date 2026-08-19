import { Component, inject, signal, ViewEncapsulation } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ManagementAuthService } from './auth/management-auth.service';

@Component({
  selector: 'app-root',
  imports: [MatIconModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './management.app.html',
  styleUrls: ['../app/app.scss', './management.app.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ManagementApp {
  readonly auth = inject(ManagementAuthService);
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);
  readonly clientAppUrl = this.resolveClientAppUrl();

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.auth.logout();
    this.closeMenu();
    void this.router.navigate(['/login']);
  }

  private resolveClientAppUrl(): string {
    const url = new URL(window.location.origin);
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      url.port = '4200';
      return url.origin;
    }
    return url.origin;
  }
}
