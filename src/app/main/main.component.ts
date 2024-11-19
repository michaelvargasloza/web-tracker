import { Component, OnInit, Inject, PLATFORM_ID, NgZone } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as mapboxgl from 'mapbox-gl';
import { ConnectionService } from '../services/connection/connection.service';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MainModalComponent } from '../modal/main-modal/main-modal.component';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    MainModalComponent,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MainComponent implements OnInit {
  map: mapboxgl.Map | undefined;
  style = 'mapbox://styles/mapbox/streets-v11';
  lat: number = -16.5008;
  lng: number = -68.1193;
  devices: any[] = [];
  positions: any[] = [];
  deviceData: any[] = [];
  markers: mapboxgl.Marker[] = [];
  showModal = false;
  selectedDevice: any;
  filteredDevices: any[] = [];
  searchQuery: string = '';
  showDeviceContent: boolean = true;
  showReportsContent: boolean = false;
  refreshIntervalId: any;
  highlightedDeviceId: number | null = null;
  selectedDeviceId: number | null = null;
  selectedDeviceForReport: number | null = null;
  dateFrom: Date | null = null;
  dateTo: Date | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
    private connectionService: ConnectionService,
    private authService: AuthService,
    private router: Router,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.map = new mapboxgl.Map({
        accessToken:
          'pk.eyJ1IjoibWljaGFlbDE2NjkzIiwiYSI6ImNtMjlkcTJjbjA0NjEydG9kaGxtMmlmYjcifQ.OvZsYHqIS3PuaE7L2Q0TfA',
        container: 'map',
        style: this.style,
        zoom: 12,
        center: [this.lng, this.lat],
        attributionControl: false,
      });

      this.getUserData();

      this.ngZone.runOutsideAngular(() => {
        this.refreshIntervalId = setInterval(() => {
          this.ngZone.run(() => this.getUserData());
        }, 30000);
      });
    }
  }

  ngOnRefresh(): void {
    if (this.authService.isAuthenticated()) {
      const email = this.authService.getEmail()!;
      const password = this.authService.getPassword()!;
      this.loadDevices(email, password);
      this.loadPositions(email, password);
    } else {
      this.router.navigate(['/login']);
    }
  }

  getUserData() {
    if (this.authService.isAuthenticated()) {
      const email = this.authService.getEmail()!;
      const password = this.authService.getPassword()!;
      this.loadDevices(email, password);
      this.loadPositions(email, password);

      if (this.showModal && this.selectedDevice) {
        const updatedDevice = this.devices.find(
          (device) => device.id === this.selectedDevice.id
        );
        if (updatedDevice) {
          const updatedPosition = this.positions.find(
            (pos) => pos.id === updatedDevice.positionId
          );
          this.selectedDevice = {
            ...updatedDevice,
            position: updatedPosition ? updatedPosition : null,
          };
        }
      }
    } else {
      this.router.navigate(['/login']);
    }
  }

  loadDevices(email: string, password: string) {
    this.connectionService.getDevices(email, password).subscribe(
      (data) => {
        this.devices = data;
        this.getData();
        this.filterDevices();
      },
      (error) => {
        console.error('Error al obtener dispositivos:', error);
      }
    );
  }

  loadPositions(email: string, password: string) {
    this.connectionService.getPositions(email, password).subscribe(
      (data) => {
        this.positions = data;
        this.getData();
      },
      (error) => {
        console.error('Error al obtener posiciones:', error);
      }
    );
  }

  getData() {
    if (this.devices.length > 0 && this.positions.length > 0) {
      this.clearMarkers();

      this.deviceData = this.devices.map((device) => {
        const position = this.positions.find(
          (pos) => pos.id === device.positionId
        );
        if (position) {
          this.addMarker(
            position.longitude,
            position.latitude,
            position.protocol,
            device
          );
        }
        return {
          ...device,
          position: position ? position : null,
        };
      });
      this.filterDevices();
    }
  }

  clearMarkers() {
    this.markers.forEach((marker) => marker.remove());
    this.markers = [];
  }

  filterDevices() {
    this.filteredDevices = this.deviceData.filter((device) =>
      device.name.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }

  addMarker(lng: number, lat: number, protocol: string, device: any) {
    const el = document.createElement('div');
    el.className = 'custom-marker';

    el.style.backgroundImage =
      protocol === 'osmand'
        ? 'url("assets/material_icons/smartphone.png")'
        : 'url("assets/material_icons/directions_car.png")';

    el.style.backgroundPosition = 'center';
    el.style.borderRadius = '50%';
    el.style.backgroundSize = 'contain';
    el.style.padding = '7px';
    el.style.backgroundOrigin = 'content-box';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.width = '28px';
    el.style.height = '28px';

    if (this.highlightedDeviceId === device.id) {
      el.style.backgroundColor = '#15559c';
      el.style.zIndex = '2';
    } else {
      el.style.backgroundColor = '#1f92d0';
    }

    const marker = new mapboxgl.Marker(el)
      .setLngLat([lng, lat])
      .addTo(this.map!);

    marker.getElement().addEventListener('click', () => {
      this.highlightedDeviceId = device.id;
      this.selectedDeviceId = device.id;

      this.getData();

      this.openModal(device);
    });

    this.markers.push(marker);
  }

  zoomToDevice(longitude: number, latitude: number, deviceId: number) {
    this.selectedDeviceId = deviceId;
    this.highlightedDeviceId = deviceId;

    if (!isNaN(longitude) && !isNaN(latitude)) {
      if (this.map) {
        this.map.flyTo({
          center: [longitude, latitude],
          zoom: 20,
          essential: true,
        });
      }
    }

    this.getData();
  }

  openModal(device: any) {
    this.selectedDevice = this.devices.find((d) => d.id === device.id);
    if (this.selectedDevice) {
      const position = this.positions.find(
        (pos) => pos.id === this.selectedDevice.positionId
      );
      this.selectedDevice = {
        ...this.selectedDevice,
        position: position ? position : null,
      };
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  onMapStyleChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const newStyle = selectElement.value;
    if (this.map) {
      this.map.setStyle(newStyle);
    }
  }

  getBatteryClass(batteryLevel: number | undefined): string {
    if (batteryLevel === undefined) return 'battery-empty';
    if (batteryLevel >= 50) return 'battery-green';
    if (batteryLevel >= 20) return 'battery-yellow';
    return 'battery-red';
  }

  toggleDeviceContent() {
    this.showDeviceContent = !this.showDeviceContent;
    this.showReportsContent = false;
  }

  toggleReportsContent() {
    this.showDeviceContent = false;
    this.showReportsContent = !this.showReportsContent;
  }

  generateReport() {
    console.log(this.selectedDeviceForReport);
    console.log(this.dateFrom);
    console.log(this.dateTo);
    if (!this.selectedDeviceForReport || !this.dateFrom || !this.dateTo) {
      alert('Por favor, completa todos los campos.');
      return;
    }

    console.log('Generando reporte para:', {
      device: this.selectedDeviceForReport,
      from: this.dateFrom,
      to: this.dateTo,
    });
  }

  logout() {
    this.authService.clearCredentials();
    this.router.navigate(['/login']);
  }
}
