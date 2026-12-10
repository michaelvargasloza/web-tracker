export interface PositionAttributes {
  readonly batteryLevel?: number;
  readonly [key: string]: unknown;
}

export interface Position {
  readonly id: number;
  readonly deviceId: number;
  readonly protocol: string;
  readonly deviceTime: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly altitude: number;
  readonly speed: number;
  readonly attributes?: PositionAttributes;
}

export interface Device {
  readonly id: number;
  readonly name: string;
  readonly status: string;
  readonly positionId: number;
  readonly uniqueId?: string;
}

export interface DeviceWithPosition extends Device {
  readonly position: Position | null;
}

export interface UserSession {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly administrator?: boolean;
}

export interface ReportFilter {
  readonly deviceId: number;
  readonly dateFrom: Date;
  readonly dateTo: Date;
}

export interface PositionDetail {
  readonly longitude: number;
  readonly latitude: number;
  readonly deviceTime: string;
}

export interface MapStyleOption {
  readonly label: string;
  readonly value: string;
}

export const MAP_STYLE_OPTIONS: readonly MapStyleOption[] = [
  { label: 'Callejero', value: 'mapbox://styles/mapbox/streets-v11' },
  { label: 'Satelite', value: 'mapbox://styles/mapbox/satellite-v9' },
  { label: 'Claro', value: 'mapbox://styles/mapbox/light-v10' },
  { label: 'Oscuro', value: 'mapbox://styles/mapbox/dark-v10' },
  { label: 'Aventura', value: 'mapbox://styles/mapbox/outdoors-v11' },
];
