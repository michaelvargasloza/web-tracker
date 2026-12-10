import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT_DIR = process.cwd();
const ENV_FILE_PATH = resolve(ROOT_DIR, '.env');
const PACKAGE_JSON_PATH = resolve(ROOT_DIR, 'package.json');
const OUTPUT_DIR = resolve(ROOT_DIR, 'src/environments');

function parseEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return {};
  }

  const parsed = {};
  const content = readFileSync(filePath, 'utf8');

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const separatorIndex = line.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key) {
      parsed[key] = value;
    }
  }

  return parsed;
}

function readAppVersion() {
  const pkg = JSON.parse(readFileSync(PACKAGE_JSON_PATH, 'utf8'));
  return pkg.version || '1.0.0';
}

function toNumber(rawValue, fallback) {
  const parsed = Number(rawValue);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function renderEnvironmentFile(isProduction, config) {
  const payload = {
    isProduction,
    ...config,
  };

  return `// Archivo autogenerado por scripts/sync-env.mjs desde .env / variables de entorno.
// No subir este archivo al repositorio (excluido en .gitignore).
import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = ${JSON.stringify(payload, null, 2)};
`;
}

const fileVars = parseEnvFile(ENV_FILE_PATH);
const getVar = (key, fallback = '') => process.env[key] ?? fileVars[key] ?? fallback;

const sharedConfig = {
  appVersion: readAppVersion(),
  apiBaseUrl: getVar('API_BASE_URL', 'https://api.example.com/api'),
  geocodeEndpoint: getVar('GEOCODE_ENDPOINT', 'https://geocode.example.com/gis_geocode'),
  geocodeFlags: getVar('GEOCODE_FLAGS', '0'),
  geocodeUid: getVar('GEOCODE_UID', ''),
  mapboxAccessToken: getVar('MAPBOX_ACCESS_TOKEN', ''),
  defaultMapStyle: getVar('DEFAULT_MAP_STYLE', 'mapbox://styles/mapbox/streets-v11'),
  defaultMapCenter: [
    toNumber(getVar('DEFAULT_MAP_LNG', '-68.1193'), -68.1193),
    toNumber(getVar('DEFAULT_MAP_LAT', '-16.5008'), -16.5008),
  ],
  defaultMapZoom: toNumber(getVar('DEFAULT_MAP_ZOOM', '12'), 12),
  refreshIntervalMs: toNumber(getVar('REFRESH_INTERVAL_MS', '30000'), 30000),
};

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(
  resolve(OUTPUT_DIR, 'environment.ts'),
  renderEnvironmentFile(true, sharedConfig),
  'utf8'
);
writeFileSync(
  resolve(OUTPUT_DIR, 'environment.development.ts'),
  renderEnvironmentFile(false, sharedConfig),
  'utf8'
);
