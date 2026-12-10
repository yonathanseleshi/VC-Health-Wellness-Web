import {Injectable, computed, inject, signal} from '@angular/core';
import {Router} from '@angular/router';
import {WellnessDemoStore} from '../../data-access/mocks/wellness-store';
import {
  DemoPersona,
  Employee,
  PermissionCode,
  RoleCode,
  UserAccount,
  UserProfile,
} from '../../domain/identity/identity.models';
import {AuthSessionAdapter, AuthStatus, PortalContext} from './auth.contract';

const STORAGE_KEY_PERSONA = 'vc_wellness_demo_persona_id';
const STORAGE_KEY_PORTAL = 'vc_wellness_demo_portal';

/**
 * Development-only mock authentication service.
 * Demonstration controls ONLY — does NOT connect to VC Auth API or Duo MFA
 * and does NOT constitute production security enforcement.
 */
@Injectable({providedIn: 'root'})
export class AuthService implements AuthSessionAdapter {
  private readonly store = inject(WellnessDemoStore);
  private readonly router = inject(Router);

  private readonly _status = signal<AuthStatus>('unauthenticated');
  private readonly _personaId = signal<string | null>(null);
  private readonly _activePortal = signal<PortalContext>('employee');

  readonly status = this._status.asReadonly();
  readonly activePortal = this._activePortal.asReadonly();
  readonly isAuthenticated = computed(() => this._status() === 'authenticated' && this._personaId() !== null);

  readonly availablePersonas = computed(() => this.store.personas());

  readonly currentPersona = computed<DemoPersona | null>(() => {
    const id = this._personaId();
    if (!id) return null;
    return this.store.personas().find((p) => p.id === id) ?? null;
  });

  readonly currentEmployee = computed<Employee | null>(() => {
    const persona = this.currentPersona();
    if (!persona) return null;
    return this.store.employees().find((e) => e.id === persona.employeeId) ?? null;
  });

  readonly currentUserAccount = computed<UserAccount | null>(() => {
    const persona = this.currentPersona();
    if (!persona) return null;
    return this.store.accounts().find((a) => a.id === persona.userId) ?? null;
  });

  readonly currentUserProfile = computed<UserProfile | null>(() => {
    const persona = this.currentPersona();
    if (!persona) return null;
    return this.store.profiles().find((p) => p.userId === persona.userId) ?? null;
  });

  readonly roles = computed<RoleCode[]>(() => this.currentPersona()?.roles ?? []);

  readonly permissions = computed<PermissionCode[]>(() => {
    const assigned = new Set(this.roles());
    const perms = new Set<PermissionCode>();
    for (const role of this.store.roles()) {
      if (assigned.has(role.code)) {
        for (const p of role.permissions) {
          perms.add(p);
        }
      }
    }
    return Array.from(perms);
  });

  readonly canAccessAdminPortal = computed(() => this.permissions().includes('admin.portal.access'));
  readonly isSystemAdmin = computed(() => this.roles().includes('system_admin'));

  readonly currentRoleDisplay = computed(() => {
    const r = this.roles();
    if (r.includes('system_admin')) return 'System Administrator';
    if (r.includes('wellness_admin')) return 'Wellness Program Administrator';
    if (r.includes('support_admin')) return 'Wellness Support Administrator';
    return 'County Employee';
  });

  readonly unreadNotificationCount = computed(() => {
    const uid = this.currentUserAccount()?.id;
    if (!uid) return 0;
    return this.store.notifications().filter((n) => n.userId === uid && !n.readAt).length;
  });

  readonly onboardingProgress = computed(() => {
    const uid = this.currentUserAccount()?.id;
    if (!uid) return null;
    return this.store.getOnboardingProgress(uid);
  });

  readonly onboardingState = computed(() => {
    const uid = this.currentUserAccount()?.id;
    if (!uid) return null;
    return this.store.getOnboardingState(uid);
  });

  readonly requiresOnboarding = computed(() => {
    const state = this.onboardingState();
    return Boolean(this.isAuthenticated() && state !== null && state !== 'completed');
  });

  constructor() {
    this.restoreDemoSessionIfPresent();
  }

  private restoreDemoSessionIfPresent(): void {
    if (typeof window === 'undefined') return;
    try {
      const savedPersonaId = window.sessionStorage.getItem(STORAGE_KEY_PERSONA);
      const savedPortal = window.sessionStorage.getItem(STORAGE_KEY_PORTAL) as PortalContext | null;
      if (savedPersonaId && this.store.personas().some((p) => p.id === savedPersonaId)) {
        this._personaId.set(savedPersonaId);
        this._status.set('authenticated');
        if (savedPortal === 'admin' && this.canAccessAdminPortal()) {
          this._activePortal.set('admin');
        } else {
          this._activePortal.set('employee');
        }
      }
    } catch {
      // Ignore storage access errors in restricted iframe environments
    }
  }

  async signInWithPersona(personaId: string): Promise<boolean> {
    const persona = this.store.personas().find((p) => p.id === personaId);
    if (!persona) return false;

    this._status.set('authenticating');
    this._personaId.set(persona.id);
    this._status.set('authenticated');
    this._activePortal.set(persona.defaultPortal);

    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(STORAGE_KEY_PERSONA, persona.id);
        window.sessionStorage.setItem(STORAGE_KEY_PORTAL, persona.defaultPortal);
      } catch {
        // Ignore storage errors
      }
    }

    return true;
  }

  signOut(): void {
    this._personaId.set(null);
    this._status.set('unauthenticated');
    this._activePortal.set('employee');
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY_PERSONA);
        window.sessionStorage.removeItem(STORAGE_KEY_PORTAL);
      } catch {
        // Ignore storage errors
      }
    }
    void this.router.navigate(['/']);
  }

  switchPortal(portal: PortalContext): boolean {
    if (portal === 'admin' && !this.canAccessAdminPortal()) {
      return false;
    }
    this._activePortal.set(portal);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(STORAGE_KEY_PORTAL, portal);
      } catch {
        // Ignore storage errors
      }
    }
    const target =
      portal === 'admin'
        ? '/admin/dashboard'
        : this.requiresOnboarding()
          ? '/app/onboarding'
          : '/app/dashboard';
    void this.router.navigate([target]);
    return true;
  }

  setActivePortalContext(portal: PortalContext): void {
    if (portal === 'admin' && !this.canAccessAdminPortal()) {
      return;
    }
    this._activePortal.set(portal);
  }

  hasRole(role: RoleCode): boolean {
    return this.roles().includes(role);
  }

  hasPermission(permission: PermissionCode): boolean {
    return this.permissions().includes(permission);
  }
}
