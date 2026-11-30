import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { ApiService } from './api.service';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export interface Membership {
  id: string;
  tenantId: string;
  role: string;
  tenant: { id: string; name: string; slug: string; plan: string; kind?: string; cnpj?: string | null };
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);

  readonly user = signal<AuthUser | null>(this.readUser());
  readonly tenantId = signal<string | null>(localStorage.getItem('compendium.tenantId'));
  readonly memberships = signal<Membership[]>([]);
  /**
   * O produto é local-first: a UI não tem tela de login. Este serviço fica
   * apenas como legado de contas para as páginas antigas fora do roteamento.
   */
  readonly openMode = signal(true);
  /** 'full' = app web completo; 'lite' = produto de aprendizado. */
  readonly mode = signal<'full' | 'lite'>('lite');
  readonly isAuthenticated = computed(
    () => this.openMode() || Boolean(this.user() && this.tenantId()),
  );

  /** Resolvida após descobrir o modo do ambiente (para o guard não correr). */
  readonly ready: Promise<void>;
  private resolveReady!: () => void;

  constructor() {
    this.ready = new Promise<void>((resolve) => {
      this.resolveReady = resolve;
    });
    this.checkOpenMode();
    if (localStorage.getItem('compendium.accessToken')) {
      this.refreshSession();
    }
  }

  /** Consulta /health (público) para saber o modo do ambiente. */
  checkOpenMode() {
    this.api.get<{ authEnabled?: boolean; localMode?: boolean; mode?: string }>('/health').subscribe({
      next: (res) => {
        const mode = res?.mode === 'lite' ? 'lite' : 'full';
        this.mode.set(mode);
        // O produto é local-first: abre direto, sem usuário/senha. O lite não
        // tem AuthModule; mesmo um /health legado com authEnabled=true não
        // pode trazer a tela de login de volta.
        this.openMode.set(true);
        if (mode === 'lite') {
          // Descarta sessão/tenant do app antigo para usar o contexto `local`.
          localStorage.removeItem('compendium.accessToken');
          localStorage.removeItem('compendium.refreshToken');
          localStorage.removeItem('compendium.tenantId');
          localStorage.removeItem('compendium.user');
          this.tenantId.set(null);
          this.user.set({ id: 'local', email: 'local@compendium.local', name: 'Local' });
        } else if (!this.user()) {
          const localUser: AuthUser = { id: 'local', email: 'local@compendium.local', name: 'Local' };
          this.user.set(localUser);
        }
        if (mode === 'full') this.refreshMemberships();
        this.resolveReady();
      },
      error: () => {
        // API ainda subindo/offline: mantém o acesso local, sem login.
        this.openMode.set(true);
        this.resolveReady();
      },
    });
  }

  login(email: string, password: string) {
    return this.api
      .post<AuthResponse>('/auth/login', { email, password })
      .pipe(tap((res) => this.applySession(res)));
  }

  register(email: string, password: string, name?: string) {
    return this.api
      .post<AuthResponse>('/auth/register', { email, password, name })
      .pipe(tap((res) => this.applySession(res)));
  }

  logout() {
    localStorage.removeItem('compendium.accessToken');
    localStorage.removeItem('compendium.refreshToken');
    localStorage.removeItem('compendium.tenantId');
    localStorage.removeItem('compendium.user');
    this.user.set(null);
    this.tenantId.set(null);
    this.memberships.set([]);
  }

  selectTenant(tenantId: string) {
    localStorage.setItem('compendium.tenantId', tenantId);
    this.tenantId.set(tenantId);
  }

  refreshMemberships() {
    this.api.get<Membership[]>('/tenants').subscribe({
      next: (memberships) => {
        this.memberships.set(memberships);
        const current = localStorage.getItem('compendium.tenantId');
        if (memberships.length && (!current || !memberships.some((m) => m.tenantId === current))) {
          this.selectTenant(memberships[0].tenantId);
        }
      },
    });
  }

  private applySession(res: AuthResponse) {
    localStorage.setItem('compendium.accessToken', res.accessToken);
    localStorage.setItem('compendium.refreshToken', res.refreshToken);
    localStorage.setItem('compendium.user', JSON.stringify(res.user));
    this.user.set(res.user);
    this.loadMemberships();
  }

  private refreshSession() {
    this.api.get<AuthUser & { memberships: Membership[] }>('/auth/me').subscribe({
      next: (me) => {
        this.user.set({ id: me.id, email: me.email, name: me.name });
        this.memberships.set(me.memberships ?? []);
        const tenant = localStorage.getItem('compendium.tenantId');
        if (!tenant && me.memberships?.length) {
          this.selectTenant(me.memberships[0].tenantId);
        }
      },
      error: () => {
        // Em modo aberto o /auth/me não exige sessão; não derruba o acesso.
        if (!this.openMode()) this.logout();
      },
    });
  }

  private loadMemberships() {
    this.api.get<Membership[]>('/tenants').subscribe({
      next: (memberships) => {
        this.memberships.set(memberships);
        if (!localStorage.getItem('compendium.tenantId') && memberships.length) {
          this.selectTenant(memberships[0].tenantId);
        }
      },
    });
  }

  private readUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem('compendium.user');
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }
}
