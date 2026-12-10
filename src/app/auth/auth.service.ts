import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface AuthCredentials {
  readonly email: string;
  readonly password: string;
}

const SESSION_EMAIL_KEY = 'wt_session_email';
const SESSION_TOKEN_KEY = 'wt_session_token';
const LEGACY_EMAIL_KEY = 'email';
const LEGACY_PASSWORD_KEY = 'password';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(@Inject(PLATFORM_ID) private readonly platformId: object) {}

  setCredentials(email: string, password: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    sessionStorage.setItem(SESSION_EMAIL_KEY, email);
    sessionStorage.setItem(SESSION_TOKEN_KEY, btoa(`${email}:${password}`));
    localStorage.removeItem(LEGACY_EMAIL_KEY);
    localStorage.removeItem(LEGACY_PASSWORD_KEY);
  }

  getEmail(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    return sessionStorage.getItem(SESSION_EMAIL_KEY);
  }

  getAuthorizationHeader(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const token = sessionStorage.getItem(SESSION_TOKEN_KEY);
    return token ? `Basic ${token}` : null;
  }

  isAuthenticated(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    return Boolean(
      sessionStorage.getItem(SESSION_EMAIL_KEY) &&
        sessionStorage.getItem(SESSION_TOKEN_KEY)
    );
  }

  clearCredentials(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    sessionStorage.removeItem(SESSION_EMAIL_KEY);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem(LEGACY_EMAIL_KEY);
    localStorage.removeItem(LEGACY_PASSWORD_KEY);
  }
}
