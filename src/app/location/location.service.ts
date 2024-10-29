import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError, shareReplay } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private readonly WIALON_UID = '17029650';
  private readonly WIALON_TOKEN = 'a4439492ba62a111e3f4108c1e6daf2058B91E6491939C9773352CDEF2B9B8107121A720';
  private cache = new Map<string, Observable<string>>();

  constructor(private http: HttpClient) { }

  // Función para geocodificación
  geocode(coordinates: Array<{ lon: string, lat: string }>): Observable<string[]> {
    const chunkSize = 400;
    const coordinateChunks = this.chunkArray(coordinates, chunkSize);
    const requests: Observable<any[]>[] = [];

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.WIALON_TOKEN}`
    });

    coordinateChunks.forEach(chunk => {
      const coordsString = JSON.stringify(chunk);
      //const url = `/api/gis_geocode?coords=${coordsString}&flags=1255211008&uid=${this.WIALON_UID}`;
      const url = `/api/gis_geocode?coords=${coordsString}&flags=1255211008&uid=${this.WIALON_UID}`;

      requests.push(this.http.get<any[]>(url, { headers }));
    });

    return requests.length ? forkJoin(requests).pipe(
      map((responses: any[][]) => {
        const flatResponses = responses.flat();
        return flatResponses.map(response => response || '-');
      }),
      catchError(err => {
        console.error('Error en la solicitud de geocodificación:', err);
        return of([]);
      })
    ) : of([]);
  }

  // Función para obtener ubicación almacenada en caché
  getCachedLocation(lat: string, lon: string): Observable<string> {
    const key = `${lat},${lon}`;
    if (!this.cache.has(key)) {
      const coordinates = [{ lon, lat }];
      const location$ = this.geocode(coordinates).pipe(
        map(locations => locations[0] || '-'),
        catchError(() => of('Error al obtener la ubicación')),
        shareReplay(1)
      );
      this.cache.set(key, location$);
    }
    return this.cache.get(key)!;
  }

  // Función para dividir un array en chunks
  private chunkArray(arr: any[], chunkSize: number): any[][] {
    const chunks = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      chunks.push(arr.slice(i, i + chunkSize));
    }
    return chunks;
  }
}
