import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { environment } from '../../../environments/environment';
import { LocationService } from './location.service';

describe('LocationService', () => {
  let service: LocationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(LocationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    service.clearCache();
  });

  it('should fetch and cache geocoded location for the same coordinates', () => {
    let firstResult = '';
    let secondResult = '';

    service.getLocation(-16.5, -68.11).subscribe((res) => {
      firstResult = res;
    });

    const req = httpMock.expectOne((r) => r.url === environment.geocodeEndpoint);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('uid')).toBe(environment.geocodeUid);
    req.flush(['Av. Arce, La Paz']);

    service.getLocation(-16.5, -68.11).subscribe((res) => {
      secondResult = res;
    });

    expect(firstResult).toBe('Av. Arce, La Paz');
    expect(secondResult).toBe('Av. Arce, La Paz');
  });

  it('should return dash fallback when API returns an empty array', () => {
    let result = '';

    service.getLocation(-16.51, -68.12).subscribe((res) => {
      result = res;
    });

    const req = httpMock.expectOne((r) => r.url === environment.geocodeEndpoint);
    req.flush([]);

    expect(result).toBe('-');
  });

  it('should return user-friendly error message when request fails', () => {
    let result = '';

    service.getLocation(-16.52, -68.13).subscribe((res) => {
      result = res;
    });

    const req = httpMock.expectOne((r) => r.url === environment.geocodeEndpoint);
    req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

    expect(result).toBe('Error al obtener la ubicacion');
  });
});
