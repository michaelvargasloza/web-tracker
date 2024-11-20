import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ConnectionService {
  private apiUrl = 'http://www.trsrastreo.com.bo:8082/api/session';
  private devicesUrl = 'http://www.trsrastreo.com.bo:8082/api/devices';
  private positionsUrl = 'http://www.trsrastreo.com.bo:8082/api/positions';

  private userData: any = null;

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    });

    const body = new HttpParams().set('email', email).set('password', password);

    return this.http.post<any>(this.apiUrl, body.toString(), { headers }).pipe(
      tap((response) => {
        this.userData = response;
      })
    );
  }

  getUserData(): any {
    return this.userData;
  }

  getDevices(email: string, password: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: 'Basic ' + btoa(`${email}:${password}`),
    });

    return this.http.get<any>(this.devicesUrl, { headers });
  }

  getPositions(email: string, password: string): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: 'Basic ' + btoa(`${email}:${password}`),
    });

    return this.http.get<any>(this.positionsUrl, { headers });
  }

  getReportPositions(
    email: string,
    password: string,
    deviceId: number,
    from: string,
    to: string
  ): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: 'Basic ' + btoa(`${email}:${password}`),
    });

    const params = new HttpParams()
      .set('deviceId', deviceId.toString())
      .set('from', from)
      .set('to', to);

    return this.http.get<any>(this.positionsUrl, { headers, params });
  }
}
