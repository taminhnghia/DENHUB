# Customer Zero Acceptance Report — DENHUB V5.0.0-BETA

Interactive console available at **`/workspace/customer-zero`** (accessible from `WorkspaceShell`, `WorkspaceLauncher`, and `CommandPalette`).

## 5 End-to-End Journeys (A–E)

| Journey | Scope | Automated Unit/Integrity Check | In-App State Runner (`/workspace/customer-zero`) | Browser Playwright E2E |
| --- | --- | --- | --- | --- |
| **A. Patient** | Discovery → Booking → QR Check-in → Care → Payment → Follow-up & Review | **PASS** (1,000 patients, 2,000 linked appointments, `hasSlotConflict`, VND math, idempotency keys) | Implemented (`PASS (State)`) | **NOT RUN** |
| **B. Clinic** | Org → Branch → Doctor → Service → Reception → Treatment → BI | **PASS** (30 orgs, 60 branches, 150 doctors, 200 services, 500 plans, tenant isolation) | Implemented (`PASS (State)`) | **NOT RUN** |
| **C. Supplier** | Create product → RFQ → Quote → PO → Delivery → AP Payables | **PASS** (500 products, 30 suppliers, `supplier` denied EHR; AP linked live to Finance) | Implemented (`PASS (State)`) | **NOT RUN** |
| **D. Lab** | Zero-PII Order → 10-stage Kanban → Delivery → Acceptance | **PASS** (20 labs, all orders `BN-*` masked, `lab_technician` denied `ehr:read`) | Implemented (`PASS (State)`) | **NOT RUN** |
| **E. Academy** | Create course → Enroll → Study → Assessment → Internal Certificate | **PASS** (50 courses, all `accredited === false`) | Implemented (`PASS (State)`) | **NOT RUN** |

## SMP05 Master Data Parity
All 11 targets confirmed by `tests/denhub.test.ts` (**12 PASS, 0 FAIL**):
- 30 organizations · 60 branches · 150 practitioners · 1,000 patients · 2,000 appointments · 500 treatment plans · 200 dental services · 500 marketplace/supply products · 30 suppliers · 20 labs · 50 academy courses.

## Honest Gaps Remaining
- Automated browser E2E (`Playwright`) across interactive forms (modals, clicks, toast feedback, localStorage reload persistence) is **NOT RUN** in this sandbox.
- Live multi-user server persistence, real payment webhooks, and live messaging gateways are **BLOCKED** pending environment provisioning (`Services Last` phase).
