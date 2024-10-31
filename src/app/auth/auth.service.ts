import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  setCredentials(email: string, password: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('email', email);
      localStorage.setItem('password', password);
    }
  }

  getEmail(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('email');
    }
    return null;
  }

  getPassword(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('password');
    }
    return null;
  }

  isAuthenticated(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      return !!this.getEmail() && !!this.getPassword();
    }
    return false;
  }

  clearCredentials(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('email');
      localStorage.removeItem('password');
    }
  }
}
