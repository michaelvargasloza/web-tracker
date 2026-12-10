import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { PositionDetailModalComponent } from '../../shared/components/position-detail-modal/position-detail-modal.component';
import type { DeviceWithPosition } from '../../core/models/tracking.models';

@Component({
  selector: 'app-main-modal',
  imports: [PositionDetailModalComponent],
  templateUrl: './main-modal.component.html',
  styleUrl: './main-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainModalComponent {
  @Input() device: DeviceWithPosition | null = null;
  @Output() close = new EventEmitter<void>();

  closeModal(): void {
    this.close.emit();
  }
}
