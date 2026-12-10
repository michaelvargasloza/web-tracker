import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { PositionDetailModalComponent } from '../../shared/components/position-detail-modal/position-detail-modal.component';

@Component({
  selector: 'app-info-modal',
  imports: [PositionDetailModalComponent],
  templateUrl: './info-modal.component.html',
  styleUrl: './info-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InfoModalComponent {
  @Input() reportLongitude?: number;
  @Input() reportLatitude?: number;
  @Input() reportDeviceTime = '';
  @Output() close = new EventEmitter<void>();

  closeInfoModal(): void {
    this.close.emit();
  }
}
