import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { LocationService } from '../../../services/location/location.service';
import type { Position } from '../../../core/models/tracking.models';
import {
  formatBoliviaTimestamp,
  formatIsoDateTime,
} from '../../../shared/utils/date-time.util';
import { knotsToKmh, sanitizeFileName } from '../../../shared/utils/geo-format.util';

const BRAND_LOGO_PATH = './assets/codelab_isologo.png';
const PDF_MARGIN = 14;
const BRAND_RGB: [number, number, number] = [31, 146, 208];

@Injectable({
  providedIn: 'root',
})
export class PdfReportService {
  constructor(private readonly locationService: LocationService) {}

  async exportPositions(
    positions: readonly Position[],
    deviceName: string,
    isoDateFrom: string,
    isoDateTo: string
  ): Promise<void> {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
      import('jspdf'),
      import('jspdf-autotable'),
    ]);

    const doc = new jsPDF('l');
    const pageWidth = doc.internal.pageSize.width;
    const formattedTimestamp = formatBoliviaTimestamp();

    const logoImage = await this.loadLogoImage();
    if (logoImage) {
      doc.addImage(logoImage, 'PNG', PDF_MARGIN, 10, 17, 12);
    }

    doc.setFontSize(10);
    doc.text(`Generado: ${formattedTimestamp}`, 230, 12);

    doc.setFontSize(18);
    doc.text('Posiciones', 125, 28);

    doc.setFontSize(12);
    doc.setFillColor(...BRAND_RGB);
    doc.rect(PDF_MARGIN, 40, pageWidth - PDF_MARGIN * 2, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text('Parametros', PDF_MARGIN + 116, 46);

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Dispositivo: ${deviceName}`, PDF_MARGIN + 5, 60);
    doc.text(`Desde: ${formatIsoDateTime(isoDateFrom)}`, PDF_MARGIN + 5, 65);
    doc.text(`Hasta: ${formatIsoDateTime(isoDateTo)}`, PDF_MARGIN + 5, 70);

    const tableBody = await Promise.all(
      positions.map(async (position) => {
        const location = await firstValueFrom(
          this.locationService.getLocation(position.latitude ?? 0, position.longitude ?? 0)
        ).catch(() => '-');

        return [
          formatIsoDateTime(position.deviceTime),
          String(position.latitude ?? 0),
          String(position.longitude ?? 0),
          `${(position.altitude ?? 0).toFixed(2)} m`,
          `${knotsToKmh(position.speed).toFixed(2)} km/h`,
          location,
        ];
      })
    );

    autoTable(doc, {
      head: [['Fecha', 'Latitud', 'Longitud', 'Altitud', 'Velocidad', 'Ubicacion']],
      body: tableBody,
      startY: 80,
      headStyles: {
        fontSize: 8,
        halign: 'center',
        fillColor: BRAND_RGB,
        textColor: [255, 255, 255],
      },
      bodyStyles: { fontSize: 8 },
      theme: 'striped',
      didDrawPage: (data) => {
        const footerText = `Pagina ${data.pageNumber}`;
        const textWidth = doc.getTextWidth(footerText);
        doc.setFontSize(8);
        doc.text(
          footerText,
          (pageWidth - textWidth) / 2,
          doc.internal.pageSize.height - 10
        );
      },
    });

    const fileName = `rpt_posiciones_${sanitizeFileName(deviceName)}_${sanitizeFileName(formattedTimestamp)}.pdf`;
    doc.save(fileName);
  }

  private loadLogoImage(): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = BRAND_LOGO_PATH;
    });
  }
}
