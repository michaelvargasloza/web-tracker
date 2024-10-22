import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private email: string | null = null;
  private password: string | null = null;

  setCredentials(email: string, password: string): void {
    this.email = email;
    this.password = password;
  }

  getEmail(): string | null {
    return this.email;
  }

  getPassword(): string | null {
    return this.password;
  }
}