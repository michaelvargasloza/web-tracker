import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { MapService } from '../features/tracking/services/map.service';
import { TrackingDataService } from '../features/tracking/services/tracking-data.service';
import { ReportExportService } from '../features/reports/services/report-export.service';
import { MainComponent } from './main.component';
import type { DeviceWithPosition } from '../core/models/tracking.models';

describe('MainComponent', () => {
  let component: MainComponent;
  let fixture: ComponentFixture<MainComponent>;
  let authSpy: jasmine.SpyObj<AuthService>;
  let mapSpy: jasmine.SpyObj<MapService>;
  let trackingSpy: jasmine.SpyObj<TrackingDataService>;
  let reportExportSpy: jasmine.SpyObj<ReportExportService>;
  let router: Router;

  const mockDevices: DeviceWithPosition[] = [
    {
      id: 1,
      name: 'Truck One',
      status: 'online',
      positionId: 11,
      position: {
        id: 11,
        deviceId: 1,
        protocol: 'osmand',
        deviceTime: '2026-05-15T12:00:00Z',
        latitude: -16.5,
        longitude: -68.11,
        altitude: 3600,
        speed: 10,
      },
    },
  ];

  beforeEach(async () => {
    authSpy = jasmine.createSpyObj<AuthService>('AuthService', [
      'isAuthenticated',
      'clearCredentials',
    ]);
    authSpy.isAuthenticated.and.returnValue(true);

    mapSpy = jasmine.createSpyObj<MapService>('MapService', [
      'initialize',
      'setStyle',
      'flyTo',
      'renderDeviceMarkers',
      'renderReportRoute',
      'clearMarkers',
      'clearRouteLine',
      'destroy',
    ]);
    mapSpy.initialize.and.resolveTo();

    trackingSpy = jasmine.createSpyObj<TrackingDataService>('TrackingDataService', [
      'loadDevicesWithPositions',
      'filterDevices',
    ]);
    trackingSpy.loadDevicesWithPositions.and.returnValue(of(mockDevices));
    trackingSpy.filterDevices.and.callFake((devices, query) =>
      devices.filter((d) => d.name.toLowerCase().includes(query.trim().toLowerCase()))
    );

    reportExportSpy = jasmine.createSpyObj<ReportExportService>('ReportExportService', [
      'fetchPositions',
      'exportReport',
    ]);

    await TestBed.configureTestingModule({
      imports: [MainComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: AuthService, useValue: authSpy },
        { provide: TrackingDataService, useValue: trackingSpy },
        { provide: ReportExportService, useValue: reportExportSpy },
      ],
    })
      .overrideComponent(MainComponent, {
        set: { providers: [{ provide: MapService, useValue: mapSpy }] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(MainComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create and initialize map with loaded devices', () => {
    expect(component).toBeTruthy();
    expect(mapSpy.initialize).toHaveBeenCalledWith('map');
    expect(component.deviceData.length).toBe(1);
    expect(component.filteredDevices.length).toBe(1);
  });

  it('should filter devices when search query changes', () => {
    component.onSearchQueryChange('non-existent');

    expect(component.filteredDevices.length).toBe(0);
  });

  it('should clear credentials and redirect to /login on logout', () => {
    const navigateSpy = spyOn(router, 'navigate');

    component.onLogout();

    expect(authSpy.clearCredentials).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  it('should clean up map resources on destroy', () => {
    component.ngOnDestroy();

    expect(mapSpy.destroy).toHaveBeenCalled();
  });
});
