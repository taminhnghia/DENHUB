# Test Report — DENHUB V1.0.0-RC (SMP 07–08)

Verification summary distinguishing real executed results from unrun/blocked checks:

| Category | Status | Details |
| --- | --- | --- |
| Automated Unit, Integrity & Security Suite (`npm test` → `tsx tests/denhub.test.ts`) | **PASS** | **21 PASS, 0 FAIL** (exit code 0) |
| TypeScript Type Check (`npm run lint` / `tsc --noEmit`) | **PASS** | Completed with zero errors via `lint_applet` |
| Production Bundle (`npm run build` / Vite with route lazy splitting) | **PASS** | Build succeeded via `compile_applet` |
| Localization Parity (`src/i18n/translations.ts`) | **PASS** | 90 typed keys enforced via `Record<Locale, TranslationKeys>` across `vi`, `en`, `zh-CN`, `ja`, `ko`, `es` |
| Static Security Scan (`grep` on `src/`) | **PASS** | Zero `alert(`, `confirm(`, `prompt(`, `dangerouslySetInnerHTML`, `eval(`, `new Function`, `TODO`, `FIXME`, `console.log(` hits |
| Playwright / Headless Browser E2E | **NOT RUN** | Not available/executed in this sandbox environment |
| Live Vercel Preview/Production Deploy (`https://denhub-iota.vercel.app/`) | **NOT RUN** | Sandbox cannot trigger live Vercel CI/CD deploys |
| Live External Services (Supabase, PayOS, SMTP, SMS/ZNS, PostGIS, DICOM/STL, e-Invoice, Routing API) | **BLOCKED** | Awaiting real credentials, server endpoints, and compliance review |

## Executed Test Cases (`tests/denhub.test.ts` — 17/17 PASS)
1. `PASS` Seed idempotency.
2. `PASS` Seed SMP05 exact targets (30/60/150/1,000/2,000/500/200/500/30/20/50).
3. `PASS` Seed relational integrity across all 2,000 appointments.
4. `PASS` RBAC: `lab_technician` blocked from full EHR/sign; retains `lab:read_min_pii`.
5. `PASS` RBAC: `guest` and `supplier` blocked from clinical records; `>= 25` roles defined.
6. `PASS` Tenant isolation (`canAccessTenant`).
7. `PASS` Privacy: Lab orders contain only `BN-*` internal code.
8. `PASS` Privacy: `sanitizeNotificationText` redacts ICD-10 and sensitive allergy keywords.
9. `PASS` Finance: integer VND math & discount clamping (`calcInvoiceTotals`).
10. `PASS` Payments: unique prefixed idempotency keys.
11. `PASS` Booking engine: `DentalAvailabilityService.hasSlotConflict` excludes `cancelled`/`rescheduled`.
12. `PASS` Academy compliance: all 50 courses marked `accredited === false`.
13. `PASS` Branch isolation (`canAccessBranch`): Branch A vs Branch B enforced.
14. `PASS` Patient isolation (`canAccessPatient`): Patient A vs Patient B enforced; `lab_technician` blocked; `dentist` scoped to org.
15. `PASS` PayOS adapter: validates payment requests (blocks `javascript:` URLs) & sorts canonical query keys.
16. `PASS` PayOS webhook reconciliation: fails closed without HMAC verification, blocks duplicates, handles cancellation, settles exact matches.
17. `PASS` Loyalty ledger contract: append-only sum prevents negative balance.
18. `PASS` Onboarding anti-admin guard: blocks `platform_admin`/`super_admin`/`admin` self-registration; requires verification for clinical/B2B roles.
19. `PASS` Storage guard: 6 private + 3 public buckets exact; blocks patient files in public buckets; validates MIME types and size limits.
20. `PASS` Email templates: 10 templates defined and `renderSafeEmail` redacts clinical codes/allergies from dynamic notes.
21. `PASS` Production config validator: `evaluateProductionConfig` fails closed on missing/placeholder keys.
