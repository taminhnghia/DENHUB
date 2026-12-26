# Test Report — DENHUB V5.0.0-BETA

Verification summary distinguishing real executed results from unrun/blocked checks:

| Category | Status | Details |
| --- | --- | --- |
| Automated Unit & Integrity Suite (`npm test` → `tsx tests/denhub.test.ts`) | **PASS** | **12 PASS, 0 FAIL** (exit code 0) |
| TypeScript Type Check (`npm run lint` / `tsc --noEmit`) | **PASS** | Completed with zero errors via `lint_applet` |
| Production Bundle (`npm run build` / Vite) | **PASS** | Build succeeded via `compile_applet` |
| Localization Parity (`src/i18n/translations.ts`) | **PASS** | 90 typed keys across `vi`, `en`, `zh-CN`, `ja`, `ko`, `es` enforced by `Record<Locale, TranslationKeys>` |
| Dead Code Audit | **PASS** | Removed unused duplicate `/src/pages/public/MapPage.tsx` (`SmartMapPage.tsx` serves `/map`) |
| Playwright / Headless Browser E2E | **NOT RUN** | Not available/executed in this sandbox environment |
| Live Vercel Deploy (`https://denhub-iota.vercel.app`) | **NOT RUN** | Sandbox cannot trigger live Vercel CI/CD deploys |
| Live External Services (Supabase, PayOS, SMTP, SMS/ZNS, PostGIS, DICOM/STL, e-Invoice, Routing API) | **BLOCKED** | Awaiting real credentials, server endpoints, and compliance review |

## Executed Test Cases (`tests/denhub.test.ts` — 12/12 PASS)
1. `PASS` Seed idempotency: repeated runs produce identical org/branch/patient IDs and appointment dates.
2. `PASS` Seed SMP05 exact targets: 30 orgs, 60 branches, 150 doctors, 1,000 patients, 2,000 appointments, 500 plans, 200 services, 500 supplies, 30 suppliers, 20 labs, 50 courses.
3. `PASS` Seed relational integrity: all 2,000 appointments link to valid org, branch, patient, doctor, and service.
4. `PASS` RBAC: `lab_technician` cannot read full EHR or sign clinical records; retains `lab:read_min_pii`.
5. `PASS` RBAC: `guest` and `supplier` cannot read clinical records; `dentist` can sign EHR; `accountant` has `finance:read`; `>= 25` roles defined.
6. `PASS` Tenant isolation: `clinic_manager` scoped to own org (`org-01`), denied `org-02`/null; `platform_admin`/`super_admin` global.
7. `PASS` Privacy: Lab orders contain only `BN-*` internal code and never full patient names.
8. `PASS` Privacy: `sanitizeNotificationText` redacts ICD-10 (`K02.1`) and sensitive clinical allergy keywords (`Penicillin`).
9. `PASS` Finance: `calcInvoiceTotals` handles integer VND safely and clamps excessive discounts.
10. `PASS` Payments: `createIdempotencyKey('PAY')` returns unique prefixed keys.
11. `PASS` Booking engine: `DentalAvailabilityService.hasSlotConflict` catches doctor & chair conflicts, excludes `cancelled` and `rescheduled`, and counts open slots accurately.
12. `PASS` Academy compliance: all 50 platform courses have `accredited === false` (no false CME claims).

*Note*: During the initial `npm test` run, test #11 failed because it called `checkSlotConflict` instead of the actual API method `hasSlotConflict`. The test was updated to match `src/services/geo/availabilityService.ts`, and `npm test` passed 12/12.
