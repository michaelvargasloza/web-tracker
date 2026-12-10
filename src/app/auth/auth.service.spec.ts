import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'browser' }],
    });
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should store credentials in sessionStorage and clear legacy localStorage keys', () => {
    localStorage.setItem('email', 'legacy@test.com');
    localStorage.setItem('password', 'legacy-secret');

    service.setCredentials('user@test.com', 'dummy-pass');

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.getEmail()).toBe('user@test.com');
    expect(service.getAuthorizationHeader()).toBe(
      `Basic ${btoa('user@test.com:dummy-pass')}`
    );
    expect(localStorage.getItem('password')).toBeNull();
  });

  it('should return false when no credentials are stored', () => {
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getEmail()).toBeNull();
    expect(service.getAuthorizationHeader()).toBeNull();
  });

  it('should clear stored session credentials on logout', () => {
    service.setCredentials('user@test.com', 'dummy-pass');

    service.clearCredentials();

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getEmail()).toBeNull();
    expect(service.getAuthorizationHeader()).toBeNull();
  });
});
