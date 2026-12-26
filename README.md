# DENHUB 360 — Unified Dental Ecosystem Platform (V6.0.0-RC1)

**Kết nối nha khoa. Nâng tầm nụ cười.**  
*Connecting Dentistry. Elevating Smiles.*

Repository: `https://github.com/taminhnghia/DENHUB.git`  
Target Production URL: `https://denhub-iota.vercel.app/`

DENHUB is a unified, multi-tenant, multi-branch dental ecosystem platform running **12 integrated pillars** inside one React + TypeScript application sharing a single Identity, Master Data, RBAC, Notification, and Workflow engine.

## Development Strategy
`CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE`

## Release Candidate Highlights (V6.0.0-RC1)
- **Route-level Code Splitting**: Heavy consumer & workspace modules (Smart Map, Odontogram, Clinical Command, Finance, Lab, Admin, BI) load via `React.lazy` + `<Suspense>` skeleton fallbacks.
- **Unified Workspace Controls**: Role-escalation guard in `switchActiveRole`, pinned favorite routes, recent activities menu, and safe session lock/logout screen inside `WorkspaceShell`.
- **Append-Only Loyalty Ledger (`/membership`)**: Points balance computed strictly from `LoyaltyTransaction` history with preventive earning and voucher redemption (no arbitrary balance edits).
- **PayOS Adapter Contract (`src/services/payments/payosAdapter.ts`)**: Request validation, canonical query builder, fail-closed HMAC-required reconciliation, duplicate webhook protection, and cancellation handling.
- **SQL Migration `005_denhub_v6_supply_loyalty.sql`**: Adds `supplier_rfqs`, `purchase_orders`, `loyalty_transactions`, and `payment_webhook_events` with RLS and constraints.
- **Separated Env Templates**: `.env.example`, `.env.demo.example`, `.env.production.example` (placeholders only, zero secrets).

## Quick Start & Commands
```bash
npm install
npm run dev      # Local dev server (port 3000)
npm test         # Automated unit & security boundary suite (21 PASS, 0 FAIL)
npm run lint     # TypeScript type check (tsc --noEmit)
npm run build    # Production Vite build (dist/)
```

## Release Documentation
- `ARCHITECTURE.md` · `FEATURE_MATRIX.md` · `DEMO_ACCOUNTS.md` · `DATABASE_SCHEMA.md`
- `ENVIRONMENT_MATRIX.md` · `SERVICE_SETUP_GUIDE.md` · `DEPLOYMENT_GUIDE.md` · `SETUP_STATUS.md`
- `SECURITY_REPORT.md` · `CUSTOMER_ZERO_REPORT.md` · `TEST_REPORT.md` · `GO_LIVE_CHECKLIST.md`
- `PRODUCTION_BLOCKERS.md` · `RELEASE_NOTES.md` · `CHANGELOG.md`

## Honest Demo vs Production Notice
This **DENHUB V1.0.0-RC (SMP 07–08)** build runs in **DEMO** mode with synthetic data only. Live Supabase Auth/Postgres/RLS, PayOS HMAC webhooks, SMTP/Resend, SMS/Zalo ZNS, DICOM/STL viewers, statutory e-Invoice, live Routing API, Playwright browser E2E, and live Vercel deployment are **not** connected or executed inside this sandbox.
