import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { LocationService } from './../../location/location.service';
import { Observable } from 'rxjs';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-main-modal',
  standalone: true,
  imports: [MatGridListModule, MatButtonModule, MatListModule, MatIconModule],
  templateUrl: './main-modal.component.html',
  styleUrls: ['./main-modal.component.css'],
})
export class MainModalComponent implements OnInit {
  @Input() device: any;
  @Output() close = new EventEmitter<void>();

  location: string | undefined;

  constructor(private locationService: LocationService) {}

  ngOnInit(): void {
    if (this.device?.position?.latitude && this.device?.position?.longitude) {
      this.getLocationHTML(
        this.device.position.latitude,
        this.device.position.longitude
      ).subscribe(
        (location) => {
          this.location = location;
          console.log(this.location);
        },
        (error) => {
          console.error('Error al obtener la ubicación:', error);
          this.location = 'Error al obtener la ubicación';
        }
      );
    }
  }

  ngOnChanges(): void {
    if (this.device?.position?.latitude && this.device?.position?.longitude) {
      this.getLocationHTML(
        this.device.position.latitude,
        this.device.position.longitude
      ).subscribe(
        (location) => {
          this.location = location;
          console.log(this.location);
        },
        (error) => {
          console.error('Error al obtener la ubicación:', error);
          this.location = 'Error al obtener la ubicación';
        }
      );
    }
  }

  getLocationHTML(latitude: string, longitude: string): Observable<string> {
    return this.locationService.getLocation(latitude, longitude);
  }

  closeModal() {
    this.close.emit();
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
}
