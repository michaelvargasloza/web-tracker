export const KNOTS_TO_KMH_FACTOR = 1.852;

const BATTERY_HIGH_THRESHOLD = 50;
const BATTERY_MEDIUM_THRESHOLD = 20;
const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

export function knotsToKmh(speedInKnots: number | null | undefined): number {
  if (speedInKnots === null || speedInKnots === undefined || Number.isNaN(speedInKnots)) {
    return 0;
  }
  return roundNumber(speedInKnots * KNOTS_TO_KMH_FACTOR, 2);
}

export function roundNumber(value: number | null | undefined, decimals: number): number {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 0;
  }
  return Number.parseFloat(value.toFixed(decimals));
}

export function getBatteryStatusClass(batteryLevel: number | undefined): string {
  if (batteryLevel === undefined) {
    return 'battery-empty';
  }
  if (batteryLevel >= BATTERY_HIGH_THRESHOLD) {
    return 'battery-green';
  }
  if (batteryLevel >= BATTERY_MEDIUM_THRESHOLD) {
    return 'battery-yellow';
  }
  return 'battery-red';
}

export function sanitizeExcelText(value: string): string {
  if (!value) {
    return '';
  }
  return FORMULA_PREFIX_REGEX.test(value) ? `'${value}` : value;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function sanitizeFileName(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]/g, '_');
}
