# Changelog

Todos los cambios notables en este proyecto se documentan en este archivo siguiendo el formato [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-10

### Added
- Generacion automatica de entornos (`scripts/sync-env.mjs`) desde `.env` o variables de entorno hacia `src/environments/environment.ts` y `environment.development.ts` (ambos excluidos en `.gitignore`), junto con el contrato de tipos `src/environments/environment.model.ts`.
- Guard funcional de autenticacion (`authGuard`) para proteger la ruta `/main`.
- Modelos estrictos de dominio en `src/app/core/models/tracking.models.ts`.
- Utilidades puras de formateo de fechas y sanitizacion (`date-time.util.ts` y `geo-format.util.ts`).
- Servicios especializados con carga diferida: `MapService`, `TrackingDataService`, `ReportExportService`, `ExcelReportService`, `PdfReportService` y `KmlReportService`.
- Subcomponentes modulares responsivos (`DeviceSidebarComponent`, `ReportsPanelComponent`, `BottomNavigationComponent`, `MapStyleSelectorComponent`, `PositionDetailModalComponent`).
- Plantilla publica `.env.example` para configuracion del servidor SSR.
- Suite de pruebas unitarias AAA con mocks HTTP (`HttpTestingController`) y pruebas de utilidades, guardias, servicios y componentes.

### Changed
- Actualizacion completa del stack de Angular 18 a Angular 22.3.3, Angular Material 22.3.2 y TypeScript 6.0.3.
- Refactorizacion de `MainComponent` de 1,029 lineas a menos de 250 lineas con lazy loading de rutas y librerias pesadas (reduccion del bundle inicial de 3.64 MB a 364 kB).
- Migracion de estilos globales y de componentes a enfoque mobile-first (`min-width`), tokens CSS HEX (regla 60-30-10), fuente base `16px`, cuadricula de 8pt y botones accesibles con areas tactiles >= 44px.
- Adopcion de `ChangeDetectionStrategy.OnPush` en todos los componentes con `ChangeDetectorRef.markForCheck()` para flujos asincronos.
- Reemplazo de alertas nativas `alert()` por notificaciones `MatSnackBar` y exposicion de la version SemVer en la interfaz de acceso.

### Fixed
- Fuga de memoria en `MainComponent` al no detener `setInterval` ni liberar el mapa en `ngOnDestroy` y `onLogout`.
- Error en tiempo de ejecucion al invocar `device.getAdjustedTime()` desde el template y propagacion de clic en el boton de informacion.
- Colision `EBUSY` en Windows al copiar `favicon.ico` duplicado durante la compilacion.
- Inconsistencia de velocidad en reportes Excel/PDF/KML (ahora convertida uniformemente de nudos a km/h).
- Test roto en `app.component.spec.ts`.

### Security
- Eliminacion completa del paquete vulnerable `tar` (`CVE-2026-140247`, `CVE-2026-140239`, `CVE-2026-23745`) al actualizar a `@angular/cli@22.3.1`.
- Eliminacion de `http-proxy-middleware` al migrar los builders de `@angular-devkit/build-angular` a `@angular/build@22.3.1`.
- Actualizacion de `jspdf` a `^4.2.1` (con `dompurify@3.5.1`) y `jspdf-autotable` a `^5.0.9`, adaptando `PdfReportService` a exports nombrados para resolver 33 alertas de seguridad (2 criticas y 9 altas).
- Correccion de vulnerabilidades en `unzipper` (`^0.12.5`) y `uuid` (`^11.1.1`) mediante `overrides` en `package.json`, y parcheo de `terser` a `5.51.4`.
- Migracion de credenciales de sesion de `localStorage` en texto plano a `sessionStorage` con limpieza de claves heredadas.
- Sanitizacion contra Formula Injection en exportaciones Excel y escape de entidades XML/CDATA en KML.
- Incorporacion de cabeceras de seguridad basicas, validacion de `PORT` y middleware global de errores en `server.ts`.
- Exclusion de `.env`, `.env.local`, `.env.*.local`, `src/environments/environment.ts` y `src/environments/environment.development.ts` en `.gitignore` para evitar la exposicion de tokens (Mapbox), UIDs y URLs privadas en repositorios publicos.
