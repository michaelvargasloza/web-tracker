export interface AppEnvironment {
  readonly isProduction: boolean;
  readonly appVersion: string;
  readonly apiBaseUrl: string;
  readonly geocodeEndpoint: string;
  readonly geocodeFlags: string;
  readonly geocodeUid: string;
  readonly mapboxAccessToken: string;
  readonly defaultMapStyle: string;
  readonly defaultMapCenter: readonly [number, number];
  readonly defaultMapZoom: number;
  readonly refreshIntervalMs: number;
}
