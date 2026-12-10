import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { PositionDetailModalComponent } from '../../shared/components/position-detail-modal/position-detail-modal.component';

@Component({
  selector: 'app-report-modal',
  imports: [PositionDetailModalComponent],
  templateUrl: './report-modal.component.html',
  styleUrl: './report-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportModalComponent {
  @Input() reportLongitude?: number;
  @Input() reportLatitude?: number;
  @Input() reportDeviceTime = '';
  @Output() close = new EventEmitter<void>();

  closeReportModal(): void {
    this.close.emit();
  }
}
