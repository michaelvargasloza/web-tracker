import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { LocationService } from './../../services/location/location.service';
import { Observable } from 'rxjs';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-report-modal',
  standalone: true,
  imports: [MatGridListModule, MatButtonModule, MatListModule, MatIconModule],
  templateUrl: './report-modal.component.html',
  styleUrl: './report-modal.component.css',
})
export class ReportModalComponent implements OnInit {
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

  closeReportModal() {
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
