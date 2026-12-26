# DENHUB Architecture (V5.0.0-BETA)

- **Unified Platform Model**: One React 19 + TypeScript + Vite 8 + Tailwind CSS v4 SPA serving **12 integrated pillars** across public consumer routes and `/workspace/*` operational modules, sharing one identity model, one store, one RBAC policy, and one master dataset.
- **Routing & Resilience**: Client-side History API routing paired with `vercel.json` SPA rewrites and security headers, wrapped in `AppErrorBoundary`. Quick discovery via `TopNav` (3-zone), `WorkspaceLauncher`, and `CommandPalette` (PII-free).
- **State & Persistence (`src/services/store.tsx`)**:
  - In-memory deterministic generator `buildDeterministicDataset()` (`src/data/seedData.ts`) scales to SMP05 targets (30 orgs, 60 branches, 150 doctors, 1,000 patients, 2,000 appointments, 500 plans, 200 services, 500 supplies, 30 suppliers, 20 labs, 50 courses) with zero bloat in `localStorage`.
  - Thin `PersistedOverlay` in `localStorage` (`denhub_demo_state_v1`) stores interactive mutations (`appointments`, `rfqs`, `purchaseOrders`, `customProducts`, `customCourses`, `customReviews`, consents, audit logs) with one-click reset.
  - Module-level local storage keys: `denhub_dt05_journal_v1`, `denhub_perio_chart_v1`, `denhub_recent_clinics_v1`, `denhub_correction_requests_v1`, `denhub_granular_consents_v1`.
- **Booking & Geospatial Engine**:
  - `DentalAvailabilityService` (`src/services/geo/availabilityService.ts`) provides authoritative slot conflict checks (`hasSlotConflict`) across chairs and practitioners, excluding `cancelled` and `rescheduled` statuses.
  - Smart Map (`SmartMapPage.tsx`) uses MapLibre GL JS + OpenFreeMap (`liberty`, `positron`, `bright`) with automatic Leaflet/OSM fallback; unused legacy `MapPage.tsx` has been deleted.
- **Authorization & Privacy (`src/services/authz.ts`)**: 25 role definitions, permission checks (`hasPermission`, `canAccessClinicalRecords`), multi-tenant boundary (`canAccessTenant`), zero-PII Lab codes (`BN-*`), and notification redaction (`sanitizeNotificationText`).
- **Internationalization (`src/i18n/translations.ts`)**: 90 typed translation keys enforced across 6 locales (`vi`, `en`, `zh-CN`, `ja`, `ko`, `es`) via `Record<Locale, TranslationKeys>`.
- **Adapters & Feature Registry (`src/services/adapters.ts`)**: Honest runtime adapter declarations (`requires_config`, `simulated_demo`, `disabled_safety`) and `ROUTE_FEATURE_REGISTRY`.
- **Database Migrations (`supabase/migrations/`)**: Four ordered SQL migrations (`001` core schema, `002` PostGIS geo layer, `003` v2 workflows, `004` v3 clinical tools). Not executed against a live Postgres server in this sandbox.
- **Automated Verification (`tests/denhub.test.ts`)**: Executed via `npm test` (`tsx tests/denhub.test.ts`).
