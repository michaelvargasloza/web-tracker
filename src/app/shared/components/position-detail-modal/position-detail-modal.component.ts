import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { Subscription } from 'rxjs';

import { LocationService } from '../../../services/location/location.service';
import { formatBoliviaDateTime } from '../../utils/date-time.util';
import { knotsToKmh } from '../../utils/geo-format.util';

@Component({
  selector: 'app-position-detail-modal',
  imports: [MatButtonModule, MatListModule, MatIconModule],
  templateUrl: './position-detail-modal.component.html',
  styleUrl: './position-detail-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PositionDetailModalComponent implements OnChanges {
  @Input() title = '';
  @Input() deviceTime = '';
  @Input() latitude?: number;
  @Input() longitude?: number;
  @Input() speedInKnots?: number;
  @Input() shouldShowSpeed = false;
  @Output() closeRequested = new EventEmitter<void>();

  locationText = '';

  private readonly locationService = inject(LocationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private locationSubscription?: Subscription;

  ngOnChanges(): void {
    this.loadLocation();
  }

  get formattedTime(): string {
    return formatBoliviaDateTime(this.deviceTime);
  }

  get formattedSpeedKmh(): number {
    return knotsToKmh(this.speedInKnots);
  }

  onClose(): void {
    this.closeRequested.emit();
  }

  private loadLocation(): void {
    this.locationSubscription?.unsubscribe();

    if (this.latitude === undefined || this.longitude === undefined) {
      this.locationText = '-';
      return;
    }

    this.locationSubscription = this.locationService
      .getLocation(this.latitude, this.longitude)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resolvedLocation) => {
          this.locationText = resolvedLocation;
          this.cdr.markForCheck();
        },
        error: () => {
          this.locationText = 'Error al obtener la ubicacion';
          this.cdr.markForCheck();
        },
      });
  }
}
