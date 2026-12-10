import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { ConnectionService } from '../../../services/connection/connection.service';
import { TrackingDataService } from './tracking-data.service';
import type { Device, Position } from '../../../core/models/tracking.models';

describe('TrackingDataService', () => {
  let service: TrackingDataService;
  let connectionSpy: jasmine.SpyObj<ConnectionService>;

  beforeEach(() => {
    connectionSpy = jasmine.createSpyObj<ConnectionService>('ConnectionService', [
      'getDevices',
      'getPositions',
    ]);

    TestBed.configureTestingModule({
      providers: [{ provide: ConnectionService, useValue: connectionSpy }],
    });

    service = TestBed.inject(TrackingDataService);
  });

  it('should merge devices with matching positions by positionId', (done) => {
    const devices: Device[] = [
      { id: 1, name: 'Truck A', status: 'online', positionId: 10 },
      { id: 2, name: 'Van B', status: 'offline', positionId: 99 },
    ];
    const positions: Position[] = [
      {
        id: 10,
        deviceId: 1,
        protocol: 'osmand',
        deviceTime: '2026-05-15T12:00:00Z',
        latitude: -16.5,
        longitude: -68.1,
        altitude: 3600,
        speed: 10,
      },
    ];

    connectionSpy.getDevices.and.returnValue(of(devices));
    connectionSpy.getPositions.and.returnValue(of(positions));

    service.loadDevicesWithPositions().subscribe((result) => {
      expect(result.length).toBe(2);
      expect(result[0].position?.id).toBe(10);
      expect(result[1].position).toBeNull();
      done();
    });
  });

  it('should filter devices case-insensitively by search query', () => {
    const list = [
      { id: 1, name: 'Truck Alpha', status: 'online', positionId: 1, position: null },
      { id: 2, name: 'Sedan Beta', status: 'offline', positionId: 2, position: null },
    ];

    expect(service.filterDevices(list, 'alpha').length).toBe(1);
    expect(service.filterDevices(list, '   ').length).toBe(2);
  });
});
