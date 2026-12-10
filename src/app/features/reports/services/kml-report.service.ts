import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { LocationService } from '../../../services/location/location.service';
import type { Position } from '../../../core/models/tracking.models';
import {
  formatBoliviaTimestamp,
  formatIsoDateTime,
} from '../../../shared/utils/date-time.util';
import {
  escapeXml,
  knotsToKmh,
  sanitizeFileName,
} from '../../../shared/utils/geo-format.util';

@Injectable({
  providedIn: 'root',
})
export class KmlReportService {
  constructor(private readonly locationService: LocationService) {}

  async exportPositions(
    positions: readonly Position[],
    deviceName: string
  ): Promise<void> {
    const formattedTimestamp = formatBoliviaTimestamp();
    const kmlContent = await this.buildKmlDocument(positions, deviceName);

    const blob = new Blob([kmlContent], {
      type: 'application/vnd.google-earth.kml+xml',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rpt_posiciones_${sanitizeFileName(deviceName)}_${sanitizeFileName(formattedTimestamp)}.kml`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async buildKmlDocument(
    positions: readonly Position[],
    deviceName: string
  ): Promise<string> {
    const validPositions = positions.filter((p) => p.latitude && p.longitude);
    const routeCoordinates = validPositions
      .map((p) => `${p.longitude},${p.latitude},0`)
      .join(' ');

    const placemarks = await Promise.all(
      validPositions.map(async (position) => {
        const location = await firstValueFrom(
          this.locationService.getLocation(position.latitude, position.longitude)
        ).catch(() => 'Error al obtener la ubicacion');

        const safeLocation = escapeXml(location);
        const safeTime = escapeXml(formatIsoDateTime(position.deviceTime));
        const speedKmh = knotsToKmh(position.speed).toFixed(2);
        const altitude = (position.altitude ?? 0).toFixed(2);

        return `
          <Placemark>
            <name>${safeTime}</name>
            <description><![CDATA[
              <p>Latitud: ${position.latitude}</p>
              <p>Longitud: ${position.longitude}</p>
              <p>Altitud: ${altitude} m</p>
              <p>Velocidad: ${speedKmh} km/h</p>
              <p>Ubicacion: ${safeLocation}</p>
            ]]></description>
            <styleUrl>#pointIcon</styleUrl>
            <Point>
              <coordinates>${position.longitude},${position.latitude},0</coordinates>
            </Point>
          </Placemark>`;
      })
    );

    const safeDeviceName = escapeXml(deviceName);

    return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Posiciones</name>
    <description>Codelab Software</description>
    <Style id="pointIcon">
      <IconStyle>
        <Icon>
          <href>https://maps.google.com/mapfiles/kml/pal3/icon57.png</href>
        </Icon>
      </IconStyle>
    </Style>
    <Style id="lineStyle">
      <LineStyle>
        <color>FFFD8B08</color>
        <width>5</width>
      </LineStyle>
    </Style>
    <Folder>
      <name>${safeDeviceName}</name>
      ${placemarks.join('')}
      <Placemark>
        <name>Ruta</name>
        <styleUrl>#lineStyle</styleUrl>
        <LineString>
          <coordinates>${routeCoordinates}</coordinates>
        </LineString>
      </Placemark>
    </Folder>
  </Document>
</kml>`;
  }
}
