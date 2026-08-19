import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ManagementAuthService } from './management-auth.service';

export const managementAuthGuard: CanActivateFn = (_route, state) => {
  const auth = inject(ManagementAuthService);
  return auth.authenticated()
    ? true
    : inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
