import {Signal} from '@angular/core';
import {
  DemoPersona,
  Employee,
  PermissionCode,
  RoleCode,
  UserAccount,
  UserProfile,
} from '../../domain/identity/identity.models';

export type PortalContext = 'employee' | 'admin';

export type AuthStatus =
  | 'unauthenticated'
  | 'authenticating'
  | 'authenticated'
  | 'session_expired';

/**
 * Replaceable authentication abstraction.
 * Production Foundation Wave 03 will swap the mock implementation with the approved
 * Ventura County VC Auth API + Duo MFA adapter without modifying feature pages.
 */
export interface AuthSessionAdapter {
  readonly status: Signal<AuthStatus>;
  readonly isAuthenticated: Signal<boolean>;
  readonly currentPersona: Signal<DemoPersona | null>;
  readonly currentEmployee: Signal<Employee | null>;
  readonly currentUserAccount: Signal<UserAccount | null>;
  readonly currentUserProfile: Signal<UserProfile | null>;
  readonly activePortal: Signal<PortalContext>;
  readonly roles: Signal<RoleCode[]>;
  readonly permissions: Signal<PermissionCode[]>;
  signInWithPersona(personaId: string): Promise<boolean>;
  signOut(): void;
  switchPortal(portal: PortalContext): boolean;
  hasRole(role: RoleCode): boolean;
  hasPermission(permission: PermissionCode): boolean;
}
