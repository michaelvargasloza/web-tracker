import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { LocationService } from '../../../services/location/location.service';
import type { Position } from '../../../core/models/tracking.models';
import {
  formatBoliviaTimestamp,
  formatIsoDateTime,
} from '../../../shared/utils/date-time.util';
import {
  knotsToKmh,
  sanitizeExcelText,
  sanitizeFileName,
} from '../../../shared/utils/geo-format.util';

const BRAND_ACCENT_ARGB = '1F92D0';
const WHITE_ARGB = 'FFFFFF';
const BRAND_LOGO_PATH = './assets/codelab_isologo.png';

const EXCEL_HEADERS = [
  'Fecha',
  'Latitud',
  'Longitud',
  'Altitud',
  'Velocidad',
  'Ubicacion',
  'Link',
] as const;

@Injectable({
  providedIn: 'root',
})
export class ExcelReportService {
  constructor(private readonly locationService: LocationService) {}

  async exportPositions(
    positions: readonly Position[],
    deviceName: string,
    isoDateFrom: string,
    isoDateTo: string
  ): Promise<void> {
    const [ExcelJS, FileSaver] = await Promise.all([
      import('exceljs'),
      import('file-saver'),
    ]);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Posiciones');
    const formattedTimestamp = formatBoliviaTimestamp();

    await this.addLogoIfAvailable(workbook, worksheet);
    this.buildReportHeader(
      worksheet,
      deviceName,
      isoDateFrom,
      isoDateTo,
      formattedTimestamp
    );

    for (const position of positions) {
      const location = await firstValueFrom(
        this.locationService.getLocation(position.latitude ?? 0, position.longitude ?? 0)
      ).catch(() => 'Error al obtener la ubicacion');

      const lat = Number(position.latitude) || 0;
      const lon = Number(position.longitude) || 0;
      const altitude = `${(position.altitude ?? 0).toFixed(2)} m`;
      const speed = `${knotsToKmh(position.speed).toFixed(2)} km/h`;

      const row = worksheet.addRow([
        formatIsoDateTime(position.deviceTime),
        lat,
        lon,
        altitude,
        speed,
        sanitizeExcelText(location),
        null,
      ]);

      row.eachCell((cell) => {
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      });

      const safeCoords = `${lat},${lon}`;
      const hyperlinkFormula = `HYPERLINK("https://www.google.com.bo/maps/dir/${safeCoords}/${safeCoords}/@${safeCoords},18z?hl=es", "Ver")`;
      row.getCell(7).value = { formula: hyperlinkFormula };
      row.getCell(7).font = { color: { argb: BRAND_ACCENT_ARGB }, bold: true };
    }

    worksheet.columns = [
      { key: 'Fecha', width: 20 },
      { key: 'Latitud', width: 14 },
      { key: 'Longitud', width: 14 },
      { key: 'Altitud', width: 16 },
      { key: 'Velocidad', width: 16 },
      { key: 'Ubicacion', width: 32 },
      { key: 'Link', width: 10 },
    ];

    const buffer = await workbook.xlsx.writeBuffer();
    const saveAs = FileSaver.saveAs ?? FileSaver.default?.saveAs;
    const fileName = `rpt_posiciones_${sanitizeFileName(deviceName)}_${sanitizeFileName(formattedTimestamp)}.xlsx`;
    saveAs(
      new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      fileName
    );
  }

  private async addLogoIfAvailable(
    workbook: import('exceljs').Workbook,
    worksheet: import('exceljs').Worksheet
  ): Promise<void> {
    try {
      const response = await fetch(BRAND_LOGO_PATH);
      if (!response.ok) {
        return;
      }
      const buffer = await response.arrayBuffer();
      const imageId = workbook.addImage({ buffer, extension: 'png' });
      worksheet.addImage(imageId, 'A1:A2');
    } catch {
      // Proceed without logo if asset cannot be fetched.
    }
  }

  private buildReportHeader(
    worksheet: import('exceljs').Worksheet,
    deviceName: string,
    isoDateFrom: string,
    isoDateTo: string,
    formattedTimestamp: string
  ): void {
    worksheet.mergeCells('F1:G1');
    worksheet.getCell('F1').value = `Generado: ${formattedTimestamp}`;
    worksheet.getCell('F1').alignment = { vertical: 'middle', horizontal: 'right' };
    worksheet.getCell('F1').font = { bold: true };

    worksheet.mergeCells('A3:G3');
    worksheet.getCell('A3').value = 'Posiciones';
    worksheet.getCell('A3').alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getCell('A3').font = { bold: true, size: 16 };

    worksheet.mergeCells('A5:G5');
    const paramCell = worksheet.getCell('A5');
    paramCell.value = 'Parametros';
    paramCell.alignment = { vertical: 'middle', horizontal: 'center' };
    paramCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: BRAND_ACCENT_ARGB },
    };
    paramCell.font = { color: { argb: WHITE_ARGB }, bold: true };

    worksheet.getCell('A6').value = 'Dispositivo:';
    worksheet.getCell('A6').font = { bold: true };
    worksheet.getCell('B6').value = sanitizeExcelText(deviceName);

    worksheet.getCell('C6').value = 'Desde:';
    worksheet.getCell('C6').font = { bold: true };
    worksheet.getCell('D6').value = formatIsoDateTime(isoDateFrom);

    worksheet.getCell('E6').value = 'Hasta:';
    worksheet.getCell('E6').font = { bold: true };
    worksheet.mergeCells('F6:G6');
    worksheet.getCell('F6').value = formatIsoDateTime(isoDateTo);

    EXCEL_HEADERS.forEach((header, index) => {
      const cell = worksheet.getCell(8, index + 1);
      cell.value = header;
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: BRAND_ACCENT_ARGB },
      };
      cell.font = { color: { argb: WHITE_ARGB }, bold: true };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    });
  }
}
