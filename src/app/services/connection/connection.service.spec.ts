import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../auth/auth.service';
import { ConnectionService } from './connection.service';
import type { Device, Position, UserSession } from '../../core/models/tracking.models';

describe('ConnectionService', () => {
  let service: ConnectionService;
  let authService: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ConnectionService);
    authService = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('should authenticate user and store session user data on login', () => {
    const mockUser: UserSession = { id: 1, name: 'Test User', email: 'test@example.com' };
    let responseUser: UserSession | undefined;

    service.login('test@example.com', 'dummy-pass').subscribe((user) => {
      responseUser = user;
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/session`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Content-Type')).toBe(
      'application/x-www-form-urlencoded'
    );
    expect(req.request.body).toBe('email=test@example.com&password=dummy-pass');
    req.flush(mockUser);

    expect(responseUser).toEqual(mockUser);
    expect(service.getUserData()).toEqual(mockUser);
  });

  it('should send Authorization header when fetching devices', () => {
    authService.setCredentials('test@example.com', 'dummy-pass');
    const mockDevices: Device[] = [
      { id: 10, name: 'Unit 01', status: 'online', positionId: 100 },
    ];
    let result: Device[] = [];

    service.getDevices().subscribe((devices) => {
      result = devices;
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/devices`);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(
      `Basic ${btoa('test@example.com:dummy-pass')}`
    );
    req.flush(mockDevices);

    expect(result).toEqual(mockDevices);
  });

  it('should send query params when fetching report positions', () => {
    authService.setCredentials('test@example.com', 'dummy-pass');
    const mockPositions: Position[] = [];

    service
      .getReportPositions(10, '2026-10-01T00:00:00.000Z', '2026-10-01T23:59:59.000Z')
      .subscribe();

    const req = httpMock.expectOne(
      (r) =>
        r.url === `${environment.apiBaseUrl}/positions` &&
        r.params.get('deviceId') === '10' &&
        r.params.get('from') === '2026-10-01T00:00:00.000Z' &&
        r.params.get('to') === '2026-10-01T23:59:59.000Z'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockPositions);
  });
});
