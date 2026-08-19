import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { ManagementAuthService } from '../auth/management-auth.service';

@Component({
  selector: 'app-management-login',
  imports: [FormsModule, MatIconModule],
  templateUrl: './management-login.page.html',
  styleUrl: './management-login.page.scss',
})
export class ManagementLoginPage {
  private readonly auth = inject(ManagementAuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  username = '';
  password = '';
  readonly passwordVisible = signal(false);
  readonly invalidCredentials = signal(false);

  constructor() {
    if (this.auth.authenticated()) void this.router.navigate(['/admin']);
  }

  submit(): void {
    this.invalidCredentials.set(false);
    if (!this.auth.login(this.username, this.password)) {
      this.invalidCredentials.set(true);
      return;
    }
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    void this.router.navigateByUrl(returnUrl?.startsWith('/') ? returnUrl : '/admin');
  }
}
