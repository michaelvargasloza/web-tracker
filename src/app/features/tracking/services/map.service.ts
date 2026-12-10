import { Injectable } from '@angular/core';
import type * as MapboxGL from 'mapbox-gl';

import { environment } from '../../../../environments/environment';
import type { DeviceWithPosition, Position } from '../../../core/models/tracking.models';

const ROUTE_LINE_ID = 'route-line';
const DEFAULT_FLY_ZOOM = 20;
const COLOR_MARKER_DEFAULT = '#1f92d0';
const COLOR_MARKER_HIGHLIGHTED = '#15559c';

@Injectable()
export class MapService {
  private mapboxModule: typeof MapboxGL | null = null;
  private mapInstance: MapboxGL.Map | null = null;
  private markers: MapboxGL.Marker[] = [];

  async initialize(containerId: string): Promise<void> {
    if (this.mapInstance) {
      return;
    }

    const mapboxgl = await import('mapbox-gl');
    this.mapboxModule = mapboxgl;

    const MapConstructor = mapboxgl.Map ?? mapboxgl.default?.Map;
    this.mapInstance = new MapConstructor({
      accessToken: environment.mapboxAccessToken,
      container: containerId,
      style: environment.defaultMapStyle,
      zoom: environment.defaultMapZoom,
      center: [environment.defaultMapCenter[0], environment.defaultMapCenter[1]],
      attributionControl: false,
    });
  }

  setStyle(styleUrl: string): void {
    this.mapInstance?.setStyle(styleUrl);
  }

  flyTo(longitude: number, latitude: number, zoom: number = DEFAULT_FLY_ZOOM): void {
    if (!this.mapInstance || Number.isNaN(longitude) || Number.isNaN(latitude)) {
      return;
    }

    this.mapInstance.flyTo({
      center: [longitude, latitude],
      zoom,
      essential: true,
    });
  }

  renderDeviceMarkers(
    devices: readonly DeviceWithPosition[],
    highlightedDeviceId: number | null,
    onSelect: (device: DeviceWithPosition) => void
  ): void {
    if (!this.mapInstance || !this.mapboxModule) {
      return;
    }

    this.clearMarkers();
    const MarkerConstructor =
      this.mapboxModule.Marker ?? this.mapboxModule.default?.Marker;

    for (const device of devices) {
      if (!device.position) {
        continue;
      }

      const element = this.createDeviceMarkerElement(
        device.position.protocol,
        highlightedDeviceId === device.id
      );

      const marker = new MarkerConstructor(element)
        .setLngLat([device.position.longitude, device.position.latitude])
        .addTo(this.mapInstance);

      marker.getElement().addEventListener('click', () => onSelect(device));
      this.markers.push(marker);
    }
  }

  renderReportRoute(
    positions: readonly Position[],
    onSelect: (position: Position) => void
  ): void {
    if (!this.mapInstance || !this.mapboxModule) {
      return;
    }

    this.clearMarkers();
    const MarkerConstructor =
      this.mapboxModule.Marker ?? this.mapboxModule.default?.Marker;
    const coordinates: [number, number][] = [];

    for (const position of positions) {
      if (!position.latitude || !position.longitude) {
        continue;
      }

      const element = this.createReportMarkerElement();
      const marker = new MarkerConstructor(element)
        .setLngLat([position.longitude, position.latitude])
        .addTo(this.mapInstance);

      marker.getElement().addEventListener('click', () => onSelect(position));
      this.markers.push(marker);
      coordinates.push([position.longitude, position.latitude]);
    }

    this.drawRouteLine(coordinates);
  }

  clearMarkers(): void {
    for (const marker of this.markers) {
      marker.remove();
    }
    this.markers = [];
    this.clearRouteLine();
  }

  clearRouteLine(): void {
    if (!this.mapInstance) {
      return;
    }

    if (this.mapInstance.getLayer(ROUTE_LINE_ID)) {
      this.mapInstance.removeLayer(ROUTE_LINE_ID);
    }

    if (this.mapInstance.getSource(ROUTE_LINE_ID)) {
      this.mapInstance.removeSource(ROUTE_LINE_ID);
    }
  }

  destroy(): void {
    this.clearMarkers();
    this.mapInstance?.remove();
    this.mapInstance = null;
  }

  private drawRouteLine(coordinates: [number, number][]): void {
    if (!this.mapInstance) {
      return;
    }

    this.clearRouteLine();
    if (coordinates.length < 2) {
      return;
    }

    this.mapInstance.addSource(ROUTE_LINE_ID, {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates,
        },
        properties: {},
      },
    });

    this.mapInstance.addLayer({
      id: ROUTE_LINE_ID,
      type: 'line',
      source: ROUTE_LINE_ID,
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': COLOR_MARKER_DEFAULT,
        'line-width': 4,
      },
    });
  }

  private createDeviceMarkerElement(protocol: string, isHighlighted: boolean): HTMLDivElement {
    const element = document.createElement('div');
    element.className = 'custom-marker';
    element.style.backgroundImage =
      protocol === 'osmand'
        ? 'url("assets/material_icons/smartphone.png")'
        : 'url("assets/material_icons/directions_car.png")';
    element.style.backgroundPosition = 'center';
    element.style.borderRadius = '50%';
    element.style.backgroundSize = 'contain';
    element.style.padding = '5px';
    element.style.backgroundOrigin = 'content-box';
    element.style.backgroundRepeat = 'no-repeat';
    element.style.width = '24px';
    element.style.height = '24px';
    element.style.backgroundColor = isHighlighted
      ? COLOR_MARKER_HIGHLIGHTED
      : COLOR_MARKER_DEFAULT;

    if (isHighlighted) {
      element.style.zIndex = '2';
    }

    return element;
  }

  private createReportMarkerElement(): HTMLDivElement {
    const element = document.createElement('div');
    element.className = 'custom-marker';
    element.style.backgroundImage = 'url("assets/material_icons/point.png")';
    element.style.backgroundPosition = 'center';
    element.style.borderRadius = '50%';
    element.style.backgroundSize = 'contain';
    element.style.padding = '3px';
    element.style.backgroundOrigin = 'content-box';
    element.style.backgroundRepeat = 'no-repeat';
    element.style.width = '16px';
    element.style.height = '16px';
    element.style.backgroundColor = COLOR_MARKER_DEFAULT;
    element.style.zIndex = '2';
    return element;
  }
}
