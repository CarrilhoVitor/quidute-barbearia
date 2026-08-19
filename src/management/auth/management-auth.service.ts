import { Injectable, signal } from '@angular/core';

const SESSION_KEY = 'quidute-management-authenticated';

@Injectable({ providedIn: 'root' })
export class ManagementAuthService {
  private readonly authenticatedState = signal(sessionStorage.getItem(SESSION_KEY) === 'true');
  readonly authenticated = this.authenticatedState.asReadonly();

  login(username: string, password: string): boolean {
    const valid = username.trim() === 'admin' && password === '123456';
    if (valid) {
      sessionStorage.setItem(SESSION_KEY, 'true');
      this.authenticatedState.set(true);
    }
    return valid;
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
    this.authenticatedState.set(false);
  }
}
