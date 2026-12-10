# Web Tracker

**Propuesta de frontend** para rastreo GPS en tiempo real construida con **Angular 22.3**, **TypeScript 6.0**, **Angular Material 22.3**, **Angular SSR (Express)** y **Mapbox GL**, diseñada para conectarse a un servidor backend de **Traccar**. Permite monitorear dispositivos sobre el mapa, consultar ubicaciones geocodificadas y exportar reportes historicos en **Excel**, **PDF** y **KML**.

> **Nota sobre el backend:** Este repositorio contiene exclusivamente la aplicacion cliente (frontend + SSR). Para que el proyecto funcione correctamente es indispensable contar con una instancia activa de **Traccar** y tener habilitadas sus APIs REST (`/api/session`, `/api/devices` y `/api/positions`), configurando su URL en la variable `API_BASE_URL` dentro del archivo `.env`.

## Requisitos Previos

- **Backend Traccar:** Una instancia operativa de [Traccar](https://www.traccar.org/) con sus APIs REST habilitadas y accesibles desde el navegador (con CORS configurado si opera en otro origen).
- **Node.js:** `^22.22.3`, `^24.15.0` o `>= 26.0.0` (probado en `v26.15.0`).
- **npm:** `>= 10.x`.
- **Token de Mapbox GL** y **servicio de geocodificacion** configurados en `.env`.

## Instalacion y Configuracion Local

1. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```
2. Copia `.env.example` a `.env` (ignorado por Git) y completa tus valores locales:
   - `API_BASE_URL` (URL del backend Traccar)
   - `MAPBOX_ACCESS_TOKEN` (token de Mapbox GL)
   - `GEOCODE_ENDPOINT`, `GEOCODE_FLAGS`, `GEOCODE_UID` (servicio de geocodificacion)
   - `PORT` y `NODE_ENV` (servidor SSR)
3. Los archivos `src/environments/environment.ts` y `src/environments/environment.development.ts` estan excluidos en `.gitignore` y se generan automaticamente desde `.env` (o variables de entorno en CI/CD) mediante `scripts/sync-env.mjs` al ejecutar `npm start`, `npm run build`, `npm run watch` o `npm test`.

## Scripts Disponibles

| Comando | Descripcion |
| :--- | :--- |
| `npm run sync-env` | Genera localmente `src/environments/environment*.ts` a partir de `.env` o variables de entorno. |
| `npm start` | Sincroniza entorno e inicia el servidor de desarrollo (`ng serve`) en `http://localhost:4200/`. |
| `npm run build` | Genera el bundle optimizado de produccion y el servidor SSR en `dist/web-tracker/`. |
| `npm run watch` | Compila en modo observacion con configuracion de desarrollo. |
| `npm test` | Ejecuta la suite de pruebas unitarias (42 pruebas) con Karma/Jasmine. |
| `npm run serve:ssr:web-tracker` | Levanta el servidor SSR compilado (`node dist/web-tracker/server/server.mjs`). |

## Caracteristicas Tecnicas Principales

- **Rendimiento y Lazy Loading:** Rutas cargadas de forma diferida (`/login`, `/main`), estrategia `ChangeDetectionStrategy.OnPush` en todos los componentes y carga dinamica (`import()`) de `mapbox-gl`, `exceljs`, `jspdf`, `jspdf-autotable` y `file-saver` bajo demanda.
- **Seguridad y SSR:** Proteccion de rutas con `authGuard`, credenciales de sesion aisladas en `sessionStorage`, sanitizacion contra Formula Injection (Excel) y XML Injection (KML), validacion de `PORT`, cabeceras de seguridad basicas y middleware global de errores en `server.ts`.
- **Interfaz Responsiva (Mobile-First):** Tokens CSS en formato HEX (regla 60-30-10), tipografia base `16px`, cuadricula de 8pt, soporte movil sin scroll horizontal (`< 640px` hasta escritorio), controles accesibles (`>= 44px`) y notificaciones `MatSnackBar`.
- **Pruebas Automatizadas:** Pruebas unitarias bajo patron AAA/FIRST con `HttpTestingController` cubriendo autenticacion, guardias, servicios HTTP, utilidades puras, generacion KML y componentes.

## Arquitectura del Proyecto

```text
src/
├── environments/                 # Configuracion por entorno (environment.model.ts, dev, prod)
└── app/
    ├── core/
    │   ├── guards/               # Guardias funcionales de rutas (auth.guard.ts)
    │   └── models/               # Interfaces estrictas de dominio (tracking.models.ts)
    ├── auth/                     # Servicio de sesion (AuthService)
    ├── services/                 # Integracion HTTP (ConnectionService, LocationService)
    ├── features/
    │   ├── tracking/
    │   │   ├── components/       # DeviceSidebar, ReportsPanel, BottomNavigation, MapStyleSelector
    │   │   └── services/         # MapService (lazy Mapbox), TrackingDataService
    │   └── reports/
    │       └── services/         # ReportExportService, Excel/PDF/KML (carga diferida)
    ├── login/                    # Pantalla de autenticacion
    ├── main/                     # Contenedor principal de rastreo
    ├── modal/                    # Modales de detalle de dispositivo y reportes
    ├── preloader/                # Indicador global de carga
    └── shared/
        ├── components/           # PositionDetailModalComponent reutilizable
        └── utils/                # Utilidades puras (date-time.util.ts, geo-format.util.ts)
```

## Convenciones de Desarrollo y Versionamiento

- **Versionamiento:** SemVer 2.0.0 (`package.json` y `CHANGELOG.md`).
- **Commits:** Conventional Commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) en texto plano sin emojis.
- **Ramas:** Ramas cortas por tarea (`feat/<tarea>`, `fix/<error>`, `refactor/<modulo>`).

## Identidad de Marca y Recursos Graficos

Los logos, isotipos, paleta de colores y recursos visuales almacenados en `src/assets/` son propiedad exclusiva de **Codelab Software / Michael Vargas Loza**.

- **Copyright:** (c) 2026 Michael Vargas Loza. Todos los derechos reservados.
- **Uso permitido:** Exclusivamente para las interfaces oficiales de la aplicacion `web-tracker`.
- **Restricciones:** Queda prohibido alterar las proporciones, distorsionar los colores del isotipo o utilizar variantes no aprobadas en este repositorio.
