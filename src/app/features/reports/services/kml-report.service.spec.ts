import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { LocationService } from '../../../services/location/location.service';
import { KmlReportService } from './kml-report.service';
import type { Position } from '../../../core/models/tracking.models';

describe('KmlReportService', () => {
  let service: KmlReportService;
  let locationSpy: jasmine.SpyObj<LocationService>;

  beforeEach(() => {
    locationSpy = jasmine.createSpyObj<LocationService>('LocationService', ['getLocation']);

    TestBed.configureTestingModule({
      providers: [{ provide: LocationService, useValue: locationSpy }],
    });

    service = TestBed.inject(KmlReportService);
  });

  it('should generate escaped KML document with speed converted to km/h', async () => {
    const positions: Position[] = [
      {
        id: 1,
        deviceId: 5,
        protocol: 'osmand',
        deviceTime: '2026-05-15T12:00:00Z',
        latitude: -16.5,
        longitude: -68.11,
        altitude: 3600,
        speed: 10,
      },
    ];
    locationSpy.getLocation.and.returnValue(of('Av. Camacho & 16 de Julio'));

    const kml = await service.buildKmlDocument(positions, 'Truck <A>');

    expect(kml).toContain('<name>Truck &lt;A&gt;</name>');
    expect(kml).toContain('18.52 km/h');
    expect(kml).toContain('Av. Camacho &amp; 16 de Julio');
    expect(kml).toContain('-68.11,-16.5,0');
  });
});
