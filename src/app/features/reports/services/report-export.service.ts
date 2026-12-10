import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ConnectionService } from '../../../services/connection/connection.service';
import { adjustDateToLocalIso } from '../../../shared/utils/date-time.util';
import type { Position, ReportFilter } from '../../../core/models/tracking.models';
import { ExcelReportService } from './excel-report.service';
import { PdfReportService } from './pdf-report.service';
import { KmlReportService } from './kml-report.service';

export type ReportExportFormat = 'excel' | 'pdf' | 'kml';

@Injectable({
  providedIn: 'root',
})
export class ReportExportService {
  constructor(
    private readonly connectionService: ConnectionService,
    private readonly excelReportService: ExcelReportService,
    private readonly pdfReportService: PdfReportService,
    private readonly kmlReportService: KmlReportService
  ) {}

  async fetchPositions(filter: ReportFilter): Promise<Position[]> {
    const { isoDateFrom, isoDateTo } = this.buildIsoDateRange(filter);
    return firstValueFrom(
      this.connectionService.getReportPositions(
        filter.deviceId,
        isoDateFrom,
        isoDateTo
      )
    );
  }

  async exportReport(
    format: ReportExportFormat,
    filter: ReportFilter,
    deviceName: string
  ): Promise<void> {
    const { isoDateFrom, isoDateTo } = this.buildIsoDateRange(filter);
    const positions = await firstValueFrom(
      this.connectionService.getReportPositions(
        filter.deviceId,
        isoDateFrom,
        isoDateTo
      )
    );

    if (format === 'excel') {
      await this.excelReportService.exportPositions(
        positions,
        deviceName,
        isoDateFrom,
        isoDateTo
      );
      return;
    }

    if (format === 'pdf') {
      await this.pdfReportService.exportPositions(
        positions,
        deviceName,
        isoDateFrom,
        isoDateTo
      );
      return;
    }

    await this.kmlReportService.exportPositions(positions, deviceName);
  }

  private buildIsoDateRange(filter: ReportFilter): {
    isoDateFrom: string;
    isoDateTo: string;
  } {
    return {
      isoDateFrom: adjustDateToLocalIso(filter.dateFrom, 0, 0, 0),
      isoDateTo: adjustDateToLocalIso(filter.dateTo, 23, 59, 59),
    };
  }
}
