import { Component, OnInit, Inject, PLATFORM_ID, NgZone } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as mapboxgl from 'mapbox-gl';
import { ConnectionService } from '../services/connection/connection.service';
import { LocationService } from '../services/location/location.service';
import { AuthService } from '../auth/auth.service';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MainModalComponent } from '../modal/main-modal/main-modal.component';
import { ReportModalComponent } from '../modal/report-modal/report-modal.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MainModalComponent,
    ReportModalComponent,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
  ],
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
  showReportModal = false;
  selectedDevice: any;
  ReportLatitude: any;
  ReportLongitude: any;
  ReportDeviceTime: any;
  filteredDevices: any[] = [];
  searchQuery: string = '';
  showDeviceContent: boolean = true;
  showReportsContent: boolean = false;
  showPrintReportsContent: boolean = false;
  refreshIntervalId: any;
  highlightedDeviceId: number | null = null;
  selectedDeviceId: number | null = null;
  reportDeviceId: number | null = null;
  reportDateFrom: Date | null = null;
  reportDateTo: Date | null = null;
  markerCoordinates: [number, number][] = [];
  location: string | undefined;

  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
    private connectionService: ConnectionService,
    private locationService: LocationService,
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

      this.startTimer();
    }
  }

  startTimer() {
    this.clearMarkers();

    if (this.refreshIntervalId || !this.showDeviceContent) return;
    this.ngZone.runOutsideAngular(() => {
      this.refreshIntervalId = setInterval(() => {
        if (this.showDeviceContent) {
          this.ngZone.run(() => this.getUserData());
        }
      }, 30000);
    });
  }

  stopTimer() {
    if (this.refreshIntervalId) {
      clearInterval(this.refreshIntervalId);
      this.refreshIntervalId = null;
    }
  }

  toggleDeviceContent() {
    this.showDeviceContent = !this.showDeviceContent;
    this.showReportsContent = false;

    if (this.showDeviceContent) {
      const email = this.authService.getEmail()!;
      const password = this.authService.getPassword()!;

      this.map!.removeLayer('route-line');
      this.map!.removeSource('route-line');

      this.loadDevices(email, password);
      this.loadPositions(email, password);

      this.startTimer();
    } else {
      this.stopTimer();
    }
  }

  toggleReportsContent() {
    this.showDeviceContent = false;
    this.showReportsContent = !this.showReportsContent;

    if (this.showReportsContent) {
      this.stopTimer();
    } else {
      this.startTimer();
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
    this.markers.forEach((marker) => {
      marker.remove();
    });
    this.markers = [];
    this.markerCoordinates = [];

    if (this.map!.getLayer('route-line')) {
      this.map!.removeLayer('route-line');
    }

    if (this.map!.getSource('route-line')) {
      this.map!.removeSource('route-line');
    }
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
    el.style.padding = '5px';
    el.style.backgroundOrigin = 'content-box';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.width = '24px';
    el.style.height = '24px';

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

  addReportMarker(longitude: number, latitude: number, deviceTime: string) {
    const el = document.createElement('div');
    el.className = 'custom-marker';

    el.style.backgroundImage = 'url("assets/material_icons/point.png")';
    el.style.backgroundPosition = 'center';
    el.style.borderRadius = '50%';
    el.style.backgroundSize = 'contain';
    el.style.padding = '3px';
    el.style.backgroundOrigin = 'content-box';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.width = '16px';
    el.style.height = '16px';
    el.style.backgroundColor = '#1f92d0';
    el.style.zIndex = '2';

    const marker = new mapboxgl.Marker(el)
      .setLngLat([longitude, latitude])
      .addTo(this.map!);

    marker.getElement().addEventListener('click', () => {
      this.openReportModal(longitude, latitude, deviceTime);
    });

    this.markerCoordinates.push([longitude, latitude]);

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

  openReportModal(longitude: number, latitude: number, deviceTime: string) {
    this.ReportLongitude = longitude;
    this.ReportLatitude = latitude;
    this.ReportDeviceTime = deviceTime;
    this.showReportModal = true;
  }

  closeReportModal() {
    this.showReportModal = false;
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

  generateReport() {
    if (!this.reportDeviceId || !this.reportDateFrom || !this.reportDateTo) {
      alert('Por favor, completa todos los campos.');
      return;
    }

    const localTimezoneOffset = new Date().getTimezoneOffset() * 60 * 1000;

    const adjustToLocalTimezone = (
      date: Date,
      hour: number,
      minute: number,
      second: number
    ): string => {
      const adjustedDate = new Date(date.getTime());
      adjustedDate.setUTCHours(hour, minute, second);
      return new Date(
        adjustedDate.getTime() + localTimezoneOffset
      ).toISOString();
    };

    const ISODateFrom = adjustToLocalTimezone(this.reportDateFrom, 0, 0, 0);
    const ISODateTo = adjustToLocalTimezone(this.reportDateTo, 23, 59, 59);

    const email = this.authService.getEmail();
    const password = this.authService.getPassword();

    if (email && password) {
      this.connectionService
        .getReportPositions(
          email,
          password,
          this.reportDeviceId,
          ISODateFrom,
          ISODateTo
        )
        .subscribe(
          (response: any[]) => {
            this.clearMarkers();
            response.forEach((position) => {
              if (position.latitude && position.longitude) {
                this.addReportMarker(
                  position.longitude,
                  position.latitude,
                  position.deviceTime
                );
              }
            });
            this.addRouteLine();
            this.stopTimer();
            this.showPrintReportsContent = true;
          },
          (error) => {
            console.error('Error al obtener posiciones del reporte:', error);
            alert('Error al generar el reporte. Intenta nuevamente.');
          }
        );
    } else {
      alert('Error de autenticación. Por favor, inicia sesión nuevamente.');
      this.router.navigate(['/login']);
    }
  }

  addRouteLine() {
    if (this.markerCoordinates.length < 2) {
      if (this.map!.getLayer('route-line')) {
        this.map!.removeLayer('route-line');
        this.map!.removeSource('route-line');
      }
      return;
    }

    if (this.map!.getLayer('route-line')) {
      this.map!.removeLayer('route-line');
    }

    if (this.map!.getSource('route-line')) {
      this.map!.removeSource('route-line');
    }

    this.map!.addSource('route-line', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: this.markerCoordinates,
        },
        properties: {},
      },
    });

    this.map!.addLayer({
      id: 'route-line',
      type: 'line',
      source: 'route-line',
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': '#1f92d0',
        'line-width': 4,
      },
    });
  }

  exportToPDF(): void {
    try {
      if (!this.reportDeviceId || !this.reportDateFrom || !this.reportDateTo) {
        alert('Por favor, completa todos los campos.');
        return;
      }

      const localTimezoneOffset = new Date().getTimezoneOffset() * 60 * 1000;

      const adjustToLocalTimezone = (
        date: Date,
        hour: number,
        minute: number,
        second: number
      ): string => {
        const adjustedDate = new Date(date.getTime());
        adjustedDate.setUTCHours(hour, minute, second);
        return new Date(adjustedDate.getTime() + localTimezoneOffset).toISOString();
      };

      const ISODateFrom = adjustToLocalTimezone(this.reportDateFrom, 0, 0, 0);
      const ISODateTo = adjustToLocalTimezone(this.reportDateTo, 23, 59, 59);

      const email = this.authService.getEmail();
      const password = this.authService.getPassword();

      const doc = new jsPDF('l'); // 'l' para modo paisaje
      const plate = 'Placa';
      const pageWidth = doc.internal.pageSize.width;
      const margin = 14;

      const imageUrl = './assets/codelab_isologo.png';
      const image = new Image();
      image.src = imageUrl;

      image.onload = async () => {
        // Imagen
        doc.addImage(image, 'PNG', margin, 10, 24, 12);

        // Generación del reporte
        const now = new Date();
        const boliviaOffset = -4 * 60 * 60 * 1000; // UTC -4
        const localDate = new Date(now.getTime() + boliviaOffset);
        const formattedDate = localDate.toISOString().slice(0, 19).replace('T', ' ');

        doc.setFontSize(10);
        doc.text(`Generado: ${formattedDate}`, 230, 12);

        // Título del reporte
        doc.setFontSize(18);
        doc.text('Recorrido GPS', 120, 28);

        // Parámetros del reporte
        doc.setFontSize(12);
        doc.setFillColor(0, 93, 100);
        doc.rect(margin, 40, pageWidth - margin - margin, 10, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text('Parámetros', margin + 116, 46);

        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text(`Placa: ${plate}`, margin + 5, 60);
        doc.text(`Desde: ${ISODateFrom}`, margin + 5, 65);
        doc.text(`Hasta: ${ISODateTo}`, margin + 5, 70);

        if (!email || !password) {
          alert('Error de autenticación. Por favor, inicia sesión nuevamente.');
          this.router.navigate(['/login']);
          return;
        }

        if (this.reportDeviceId === null) {
          alert('Debes seleccionar un dispositivo para generar el reporte.');
          return;
        }

        try {
          const response: any[] = await this.connectionService
            .getReportPositions(email, password, this.reportDeviceId, ISODateFrom, ISODateTo)
            .toPromise();

          const tableBody = await Promise.all(
            response.map(async (position) => {
              const location = await this.getLocationHTML(
                position.latitude || 'N/A',
                position.longitude || 'N/A'
              ).toPromise().catch(() => 'Error al obtener la ubicación');

              return [
                position.latitude || 'N/A',
                position.longitude || 'N/A',
                position.speed || 'N/A',
                location
              ];
            })
          );

          autoTable(doc, {
            head: [['Latitud', 'Longitud', 'Velocidad', 'Ubicación']],
            body: tableBody,
            startY: 80,
            headStyles: {
              fontSize: 7,
              halign: 'center',
              fillColor: [0, 93, 100],
              textColor: [255, 255, 255]
            },
            bodyStyles: { fontSize: 7 },
            theme: 'striped',
            didDrawPage: (data) => {
              const text = `Página ${data.pageNumber}`;
              const textWidth = doc.getTextWidth(text);
              doc.setFontSize(8);
              doc.text(text, (pageWidth - textWidth) / 2, doc.internal.pageSize.height - 10);
            }
          });

          doc.save(`rpt_recorridoGPS_${plate}_${formattedDate}.pdf`);
        } catch (error) {
          console.error('Error al obtener posiciones del reporte:', error);
          alert('Error al generar el reporte. Intenta nuevamente.');
        }
      };
    } catch (error) {
      console.error('Ocurrió un error:', error);
    }
  }

  exportToKml(): void {
    if (!this.reportDeviceId || !this.reportDateFrom || !this.reportDateTo) {
      alert('Por favor, completa todos los campos.');
      return;
    }

    const localTimezoneOffset = new Date().getTimezoneOffset() * 60 * 1000;

    const adjustToLocalTimezone = (
      date: Date,
      hour: number,
      minute: number,
      second: number
    ): string => {
      const adjustedDate = new Date(date.getTime());
      adjustedDate.setUTCHours(hour, minute, second);
      return new Date(
        adjustedDate.getTime() + localTimezoneOffset
      ).toISOString();
    };

    const ISODateFrom = adjustToLocalTimezone(this.reportDateFrom, 0, 0, 0);
    const ISODateTo = adjustToLocalTimezone(this.reportDateTo, 23, 59, 59);

    const email = this.authService.getEmail();
    const password = this.authService.getPassword();

    if (email && password) {
      this.connectionService
        .getReportPositions(
          email,
          password,
          this.reportDeviceId,
          ISODateFrom,
          ISODateTo
        )
        .subscribe(
          async (response: any[]) => {
            const kmlHeader = `<?xml version="1.0" encoding="UTF-8"?>
              <kml xmlns="http://www.opengis.net/kml/2.2">
              <Document>
                <name>Recorrido GPS</name>
                <description>Total Radio Systems Ltda.</description>
                <Style id="pointIcon">
                  <IconStyle>
                    <Icon>
                      <href>https://maps.google.com/mapfiles/kml/pal3/icon57.png</href>
                    </Icon>
                  </IconStyle>
                </Style>
                <Style id="lineStyle">
                  <LineStyle>
                    <color>FFFD8B08</color>
                    <width>3</width>
                  </LineStyle>
                </Style>
              `;

            const kmlFooter = `
              </Document>
              </kml>`;

            let kmlContent = '';
            kmlContent += `<Folder><name></name>`;

            let coordinates = '';

            const placemarks = await Promise.all(
              response.map(async (position) => {
                if (position.latitude && position.longitude) {
                  coordinates += `${position.longitude},${position.latitude},0 `;

                  const location = await this.getLocationHTML(
                    position.latitude,
                    position.longitude
                  )
                    .toPromise()
                    .catch(() => 'Error al obtener la ubicación');

                  return `
                    <Placemark>
                      <name>${this.getAdjustedTime(position.deviceTime)}</name>
                      <description><![CDATA[
                        <p>Latitud: ${position.latitude}</p>
                        <p>Longitud: ${position.longitude}</p>
                        <p>Ubicación: ${location}</p>
                      ]]></description>
                      <styleUrl>#pointIcon</styleUrl>
                      <Point>
                        <coordinates>${position.longitude},${
                    position.latitude
                  },0</coordinates>
                      </Point>
                    </Placemark>
                  `;
                }
                return '';
              })
            );

            kmlContent += placemarks.join('');

            kmlContent += `
              <Placemark>
                <name>Ruta</name>
                <styleUrl>#lineStyle</styleUrl>
                <LineString>
                  <coordinates>${coordinates.trim()}</coordinates>
                </LineString>
              </Placemark>
            `;

            kmlContent += `</Folder>`;

            const kml = kmlHeader + kmlContent + kmlFooter;

            const blob = new Blob([kml], {
              type: 'application/vnd.google-earth.kml+xml',
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `rpt_recorridoGPS.kml`;
            a.click();
            URL.revokeObjectURL(url);
          },
          (error) => {
            console.error('Error al obtener posiciones del reporte:', error);
            alert('Error al generar el reporte. Intenta nuevamente.');
          }
        );
    } else {
      alert('Error de autenticación. Por favor, inicia sesión nuevamente.');
      this.router.navigate(['/login']);
    }
  }

  getAdjustedTime(deviceTime: string): string {
    if (!deviceTime) return '';

    const date = new Date(deviceTime);
    return date.toLocaleString('es-BO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }

  getLocationHTML(latitude: string, longitude: string): Observable<string> {
    return this.locationService.getLocation(latitude, longitude);
  }

  logout() {
    this.authService.clearCredentials();
    this.router.navigate(['/login']);
  }
}
