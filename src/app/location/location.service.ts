import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError, shareReplay } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private readonly endpoint =
    'https://geocode-maps.wialon.com/hst-api.wialon.com/gis_geocode';
  private readonly flags = '1255211008';
  private readonly uid = '17029650';
  private cache = new Map<string, Observable<string>>();

  constructor(private http: HttpClient) {}

  getLocation(lat: string, lon: string): Observable<string> {
    const cacheKey = `${lat},${lon}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    const coords = JSON.stringify([{ lon: `${lon}`, lat: `${lat}` }]);
    const url = `${this.endpoint}?coords=${coords}&flags=${this.flags}&uid=${this.uid}`;

    console.log(url);

    const location$ = this.http.get<any[]>(url).pipe(
      map((data) => {
        return data && data.length > 0 ? data[0] : 'Dirección no disponible';
      }),
      catchError((err) => {
        console.error('Error en la solicitud HTTP:', err);
        return of('Error al obtener la ubicación');
      }),
      shareReplay(1)
    );

    this.cache.set(cacheKey, location$);
    return location$;
  }
}
