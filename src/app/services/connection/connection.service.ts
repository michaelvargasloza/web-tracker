import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../auth/auth.service';
import type { Device, Position, UserSession } from '../../core/models/tracking.models';

@Injectable({
  providedIn: 'root',
})
export class ConnectionService {
  private readonly sessionUrl = `${environment.apiBaseUrl}/session`;
  private readonly devicesUrl = `${environment.apiBaseUrl}/devices`;
  private readonly positionsUrl = `${environment.apiBaseUrl}/positions`;

  private currentUser: UserSession | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService
  ) {}

  login(email: string, password: string): Observable<UserSession> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    });

    const body = new HttpParams().set('email', email).set('password', password);

    return this.http
      .post<UserSession>(this.sessionUrl, body.toString(), { headers })
      .pipe(
        tap((response) => {
          this.currentUser = response;
        })
      );
  }

  getUserData(): UserSession | null {
    return this.currentUser;
  }

  getDevices(): Observable<Device[]> {
    return this.http.get<Device[]>(this.devicesUrl, {
      headers: this.createAuthHeaders(),
    });
  }

  getPositions(): Observable<Position[]> {
    return this.http.get<Position[]>(this.positionsUrl, {
      headers: this.createAuthHeaders(),
    });
  }

  getReportPositions(
    deviceId: number,
    from: string,
    to: string
  ): Observable<Position[]> {
    const params = new HttpParams()
      .set('deviceId', deviceId.toString())
      .set('from', from)
      .set('to', to);

    return this.http.get<Position[]>(this.positionsUrl, {
      headers: this.createAuthHeaders(),
      params,
    });
  }

  private createAuthHeaders(): HttpHeaders {
    const authHeader = this.authService.getAuthorizationHeader();
    return authHeader
      ? new HttpHeaders({ Authorization: authHeader })
      : new HttpHeaders();
  }
}
