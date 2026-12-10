import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay } from 'rxjs/operators';

import { environment } from '../../../environments/environment';

const LOCATION_FALLBACK = '-';
const LOCATION_ERROR_MESSAGE = 'Error al obtener la ubicacion';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private readonly cache = new Map<string, Observable<string>>();

  constructor(private readonly http: HttpClient) {}

  getLocation(latitude: number | string, longitude: number | string): Observable<string> {
    const latStr = String(latitude);
    const lonStr = String(longitude);
    const cacheKey = `${latStr},${lonStr}`;

    const cached$ = this.cache.get(cacheKey);
    if (cached$) {
      return cached$;
    }

    const coords = JSON.stringify([{ lon: lonStr, lat: latStr }]);
    const params = new HttpParams()
      .set('coords', coords)
      .set('flags', environment.geocodeFlags)
      .set('uid', environment.geocodeUid);

    const location$ = this.http
      .get<string[]>(environment.geocodeEndpoint, { params })
      .pipe(
        map((data) => (Array.isArray(data) && data.length > 0 ? data[0] : LOCATION_FALLBACK)),
        catchError(() => of(LOCATION_ERROR_MESSAGE)),
        shareReplay(1)
      );

    this.cache.set(cacheKey, location$);
    return location$;
  }

  clearCache(): void {
    this.cache.clear();
  }
}
