import {inject} from '@angular/core';
import {CanActivateFn, Router} from '@angular/router';
import {AuthService} from '../auth/auth.service';
import {WellnessDemoStore} from '../../data-access/mocks/wellness-store';
import {PermissionCode} from '../../domain/identity/identity.models';
import {FeatureFlag} from '../../domain/reporting/reporting.models';

/**
 * Demonstration route guards.
 * NOTE: Client-side route guards support UX navigation only and do NOT replace
 * backend authorization enforcement in production.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/login'], {queryParams: {returnUrl: state.url}});
};

export const employeeGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }
  if (!auth.hasPermission('employee.portal.access')) {
    return router.createUrlTree(['/access-denied']);
  }
  auth.setActivePortalContext('employee');
  return true;
};

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }
  if (!auth.canAccessAdminPortal()) {
    return router.createUrlTree(['/access-denied']);
  }
  auth.setActivePortalContext('admin');
  return true;
};

export function permissionGuard(permission: PermissionCode): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (!auth.isAuthenticated()) {
      return router.createUrlTree(['/login']);
    }
    if (!auth.hasPermission(permission)) {
      return router.createUrlTree(['/access-denied']);
    }
    return true;
  };
}

export function featureFlagGuard(flagKey: FeatureFlag['key']): CanActivateFn {
  return () => {
    const store = inject(WellnessDemoStore);
    const router = inject(Router);
    const flag = store.featureFlags().find((f) => f.key === flagKey);
    if (flag?.enabled) {
      return true;
    }
    return router.createUrlTree(['/app/dashboard']);
  };
}
