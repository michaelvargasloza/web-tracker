import {
  ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, Inject, NgZone, OnDestroy, OnInit, PLATFORM_ID, inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { MapService } from '../features/tracking/services/map.service';
import { TrackingDataService } from '../features/tracking/services/tracking-data.service';
import { ReportExportService, type ReportExportFormat } from '../features/reports/services/report-export.service';
import { DeviceSidebarComponent } from '../features/tracking/components/device-sidebar/device-sidebar.component';
import { ReportsPanelComponent } from '../features/tracking/components/reports-panel/reports-panel.component';
import { BottomNavigationComponent } from '../features/tracking/components/bottom-navigation/bottom-navigation.component';
import { MapStyleSelectorComponent } from '../features/tracking/components/map-style-selector/map-style-selector.component';
import { MainModalComponent } from '../modal/main-modal/main-modal.component';
import { ReportModalComponent } from '../modal/report-modal/report-modal.component';
import { InfoModalComponent } from '../modal/info-modal/info-modal.component';
import { PreloaderComponent } from '../preloader/preloader.component';
import type { DeviceWithPosition, PositionDetail, ReportFilter } from '../core/models/tracking.models';

const SNACKBAR_DURATION_MS = 4000;

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrl: './main.component.css',
  imports: [
    MatSnackBarModule, DeviceSidebarComponent, ReportsPanelComponent, BottomNavigationComponent,
    MapStyleSelectorComponent, MainModalComponent, ReportModalComponent, InfoModalComponent, PreloaderComponent,
  ],
  providers: [MapService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainComponent implements OnInit, OnDestroy {
  deviceData: DeviceWithPosition[] = [];
  filteredDevices: DeviceWithPosition[] = [];
  selectedDevice: DeviceWithPosition | null = null;
  selectedDeviceId: number | null = null;
  highlightedDeviceId: number | null = null;
  reportDetail: PositionDetail | null = null;
  searchQuery = '';
  selectedMapStyle = environment.defaultMapStyle;

  isModalOpen = false;
  isReportModalOpen = false;
  isInfoModalOpen = false;
  isDevicePanelOpen = true;
  isReportsPanelOpen = false;
  isExportVisible = false;
  isReportBusy = false;

  private refreshIntervalId: ReturnType<typeof setInterval> | null = null;
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor(
    @Inject(PLATFORM_ID) private readonly platformId: object,
    private readonly trackingDataService: TrackingDataService,
    private readonly authService: AuthService,
    private readonly mapService: MapService,
    private readonly reportExportService: ReportExportService,
    private readonly snackBar: MatSnackBar,
    private readonly router: Router,
    private readonly ngZone: NgZone
  ) {}

  async ngOnInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    await this.mapService.initialize('map');
    this.loadTrackingData();
    this.startRefreshTimer();
  }

  ngOnDestroy(): void {
    this.stopRefreshTimer();
    this.mapService.destroy();
  }

  onSearchQueryChange(query: string): void {
    this.searchQuery = query;
    this.filteredDevices = this.trackingDataService.filterDevices(this.deviceData, query);
  }

  onToggleDevicePanel(): void {
    this.isDevicePanelOpen = !this.isDevicePanelOpen;
    this.isReportsPanelOpen = false;
    if (this.isDevicePanelOpen) {
      this.mapService.clearRouteLine();
      this.loadTrackingData();
      this.startRefreshTimer();
      return;
    }
    this.stopRefreshTimer();
  }

  onToggleReportsPanel(): void {
    this.isDevicePanelOpen = false;
    this.isReportsPanelOpen = !this.isReportsPanelOpen;
    if (this.isReportsPanelOpen) {
      this.stopRefreshTimer();
    } else {
      this.startRefreshTimer();
    }
  }

  onMapStyleChange(styleUrl: string): void {
    this.selectedMapStyle = styleUrl;
    this.mapService.setStyle(styleUrl);
  }

  onDeviceSelected(device: DeviceWithPosition): void {
    this.selectedDeviceId = device.id;
    this.highlightedDeviceId = device.id;
    if (device.position) {
      this.mapService.flyTo(device.position.longitude, device.position.latitude);
    }
    this.renderDevicesOnMap();
    this.selectedDevice = device;
    this.isModalOpen = true;
  }

  onInfoRequested(device: DeviceWithPosition): void {
    if (!device.position) {
      this.notify('El dispositivo seleccionado no tiene una posicion registrada.');
      return;
    }
    this.reportDetail = {
      longitude: device.position.longitude,
      latitude: device.position.latitude,
      deviceTime: device.position.deviceTime,
    };
    this.isInfoModalOpen = true;
  }

  async onGenerateReport(filter: ReportFilter): Promise<void> {
    if (!this.ensureAuthenticated()) return;
    this.isReportBusy = true;
    try {
      const positions = await this.reportExportService.fetchPositions(filter);
      this.mapService.renderReportRoute(positions, (position) => {
        this.ngZone.run(() => {
          this.reportDetail = {
            longitude: position.longitude,
            latitude: position.latitude,
            deviceTime: position.deviceTime,
          };
          this.isReportModalOpen = true;
          this.cdr.markForCheck();
        });
      });
      this.stopRefreshTimer();
      this.isExportVisible = true;
    } catch {
      this.notify('Error al generar el reporte. Intenta nuevamente.');
    } finally {
      this.isReportBusy = false;
      this.cdr.markForCheck();
    }
  }

  async onExportReport(format: ReportExportFormat, filter: ReportFilter): Promise<void> {
    if (!this.ensureAuthenticated()) return;
    const deviceName = this.deviceData.find((d) => d.id === filter.deviceId)?.name ?? '-';
    this.isReportBusy = true;
    try {
      await this.reportExportService.exportReport(format, filter, deviceName);
    } catch {
      this.notify('No se pudo exportar el archivo. Intenta nuevamente.');
    } finally {
      this.isReportBusy = false;
      this.cdr.markForCheck();
    }
  }

  onValidationError(message: string): void { this.notify(message); }
  onCloseDeviceModal(): void { this.isModalOpen = false; }
  onCloseReportModal(): void { this.isReportModalOpen = false; }
  onCloseInfoModal(): void { this.isInfoModalOpen = false; }

  onLogout(): void {
    this.stopRefreshTimer();
    this.authService.clearCredentials();
    this.router.navigate(['/login']);
  }

  private loadTrackingData(): void {
    if (!this.ensureAuthenticated()) return;
    this.trackingDataService
      .loadDevicesWithPositions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (devices) => this.handleDevicesLoaded(devices),
        error: () => this.notify('Error al cargar dispositivos o posiciones.'),
      });
  }

  private handleDevicesLoaded(devices: DeviceWithPosition[]): void {
    this.deviceData = devices;
    this.filteredDevices = this.trackingDataService.filterDevices(devices, this.searchQuery);
    this.renderDevicesOnMap();
    if (this.isModalOpen && this.selectedDevice) {
      this.selectedDevice = devices.find((d) => d.id === this.selectedDevice?.id) ?? this.selectedDevice;
    }
    this.cdr.markForCheck();
  }

  private renderDevicesOnMap(): void {
    this.mapService.renderDeviceMarkers(this.deviceData, this.highlightedDeviceId, (device) =>
      this.ngZone.run(() => {
        this.onDeviceSelected(device);
        this.cdr.markForCheck();
      })
    );
  }

  private startRefreshTimer(): void {
    if (this.refreshIntervalId || !this.isDevicePanelOpen) return;
    this.ngZone.runOutsideAngular(() => {
      this.refreshIntervalId = setInterval(() => {
        if (this.isDevicePanelOpen) {
          this.ngZone.run(() => this.loadTrackingData());
        }
      }, environment.refreshIntervalMs);
    });
  }

  private stopRefreshTimer(): void {
    if (this.refreshIntervalId) {
      clearInterval(this.refreshIntervalId);
      this.refreshIntervalId = null;
    }
  }

  private ensureAuthenticated(): boolean {
    if (this.authService.isAuthenticated()) return true;
    this.notify('Error de autenticacion. Por favor, inicia sesion nuevamente.');
    this.router.navigate(['/login']);
    return false;
  }

  private notify(message: string): void {
    this.snackBar.open(message, 'Cerrar', { duration: SNACKBAR_DURATION_MS });
  }
}
