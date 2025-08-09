import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { LocationService } from '../../services/location/location.service';
import { Observable } from 'rxjs';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-info-modal',
  standalone: true,
  imports: [MatGridListModule, MatButtonModule, MatListModule, MatIconModule],
  templateUrl: './info-modal.component.html',
  styleUrl: './info-modal.component.css',
})
export class InfoModalComponent implements OnInit {
  @Input() ReportLongitude!: number;
  @Input() ReportLatitude!: number;
  @Input() ReportDeviceTime!: string;
  @Output() close = new EventEmitter<void>();

  location: string | undefined;

  constructor(private locationService: LocationService) {}

  ngOnInit(): void {
    if (this.ReportLatitude && this.ReportLongitude) {
      this.getLocationHTML(
        this.ReportLatitude.toString(),
        this.ReportLongitude.toString()
      ).subscribe(
        (location) => {
          this.location = location;
        },
        () => {
          this.location = 'Error al obtener la ubicación';
        }
      );
    }
  }

  ngOnChanges(): void {
    if (this.ReportLatitude && this.ReportLongitude) {
      this.getLocationHTML(
        this.ReportLatitude.toString(),
        this.ReportLongitude.toString()
      ).subscribe(
        (location) => {
          this.location = location;
        },
        () => {
          this.location = 'Error al obtener la ubicación';
        }
      );
    }
  }

  getLocationHTML(latitude: string, longitude: string): Observable<string> {
    return this.locationService.getLocation(latitude, longitude);
  }

  closeInfoModal() {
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
