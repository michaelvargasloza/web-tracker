import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import type { DeviceWithPosition, ReportFilter } from '../../../../core/models/tracking.models';

@Component({
  selector: 'app-reports-panel',
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
  ],
  templateUrl: './reports-panel.component.html',
  styleUrl: './reports-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsPanelComponent {
  @Input() isOpen = false;
  @Input() isExportVisible = false;
  @Input() isBusy = false;
  @Input() devices: readonly DeviceWithPosition[] = [];

  @Output() reportRequested = new EventEmitter<ReportFilter>();
  @Output() excelExportRequested = new EventEmitter<ReportFilter>();
  @Output() pdfExportRequested = new EventEmitter<ReportFilter>();
  @Output() kmlExportRequested = new EventEmitter<ReportFilter>();
  @Output() validationFailed = new EventEmitter<string>();

  selectedDeviceId: number | null = null;
  dateFrom: Date | null = null;
  dateTo: Date | null = null;

  onGenerateReport(): void {
    const filter = this.buildValidFilter();
    if (filter) {
      this.reportRequested.emit(filter);
    }
  }

  onExportExcel(): void {
    const filter = this.buildValidFilter();
    if (filter) {
      this.excelExportRequested.emit(filter);
    }
  }

  onExportPdf(): void {
    const filter = this.buildValidFilter();
    if (filter) {
      this.pdfExportRequested.emit(filter);
    }
  }

  onExportKml(): void {
    const filter = this.buildValidFilter();
    if (filter) {
      this.kmlExportRequested.emit(filter);
    }
  }

  private buildValidFilter(): ReportFilter | null {
    if (!this.selectedDeviceId || !this.dateFrom || !this.dateTo) {
      this.validationFailed.emit('Por favor, completa todos los campos.');
      return null;
    }

    if (this.dateFrom > this.dateTo) {
      this.validationFailed.emit('La fecha inicial no puede ser posterior a la fecha final.');
      return null;
    }

    return {
      deviceId: this.selectedDeviceId,
      dateFrom: this.dateFrom,
      dateTo: this.dateTo,
    };
  }
}
