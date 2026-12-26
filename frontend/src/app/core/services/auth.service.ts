import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, afterNextRender, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
}

interface AuthResponse {
  accessToken: string;
  user: SessionUser;
}

interface StoredSession {
  accessToken: string;
  user: SessionUser;
}

const SESSION_KEY = 'tienda_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // Se llena después del primer render, para que el servidor y el navegador coincidan
  readonly user = signal<SessionUser | null>(null);

  constructor() {
    afterNextRender(() => this.user.set(this.readSession()?.user ?? null));
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap(res => this.saveSession(res)));
  }

  register(name: string, email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, { name, email, password })
      .pipe(tap(res => this.saveSession(res)));
  }

  logout() {
    if (this.isBrowser) localStorage.removeItem(SESSION_KEY);
    this.user.set(null);
  }

  // Leen el almacenamiento directamente, para que el guard decida sin esperar al render
  isLoggedIn(): boolean {
    return !!this.readSession()?.accessToken;
  }

  isAdmin(): boolean {
    return this.readSession()?.user.role === 'admin';
  }

  get token(): string | null {
    return this.readSession()?.accessToken ?? null;
  }

  private saveSession(res: AuthResponse) {
    if (this.isBrowser) {
      const session: StoredSession = { accessToken: res.accessToken, user: res.user };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
    this.user.set(res.user);
  }

  private readSession(): StoredSession | null {
    if (!this.isBrowser) return null;
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
    } catch {
      return null;
    }
  }
}