# DENHUB V3.0 Clinical & Safety Workflows

This document defines the clinical workflow safeguards implemented in DENHUB V3.0. All clinical modules currently run in **DEMO** mode with synthetic data; real patient data requires provisioning PostgreSQL/Supabase Auth/RLS (`001`–`004` migrations) and clinical governance sign-off.

## 1. Clinical Command Center (`/workspace/clinical-command`)
A 3-panel clinician cockpit designed for rapid chairside review:
- **Left Panel**: Patient code, name, allergy warnings, medical history, and recent encounters.
- **Center Panel**: Interactive FDI quick tooth picker and clinician draft notes.
- **Right Panel**: Private medical imaging list, consent status, and latest EHR version summary.
- **Sticky Action Bar**:
  1. `Save draft` — saves an unsigned EHR draft.
  2. `Sign record` — locks the record version; signed records cannot be overwritten.
  3. `Create amendment` — appends a versioned addendum preserving the original record.
  4. `Schedule follow-up` — routes directly to `/booking` with pre-selected context.

## 2. Interactive FDI Odontogram & Periodontal Chart (`/workspace/odontogram`)
- **Undo/Redo Draft Stack**: Unsigned tooth condition edits can be undone or redone before committing.
- **Version Lock Guard**: Viewing historical version `v1` enforces read-only mode so prior clinical snapshots cannot be altered.
- **Periodontal Chart (Perio)**: Clinician-entered probing depth (mm), gingival recession (mm), BOP toggle, mobility grade (`0`–`3`), and furcation (`0`, `I`, `II`, `III`). Stored in `localStorage` (`denhub_perio_chart_v1`) in demo mode; production maps to `periodontal_charts`.
- **Non-Diagnostic Policy**: Zero automated diagnoses, staging predictions, or prescriptions are generated.

## 3. Medical Imaging & DSD Manual Guide (`/workspace/imaging`)
- Zoom (`80%`–`200%`), `90°` rotation, and manual Digital Smile Design (DSD) alignment grid overlay.
- Explicit notice that STL 3D mesh/DICOM rendering requires a dedicated server-side viewer adapter in production.
- Private images are never exposed on public consumer routes.

## 4. Specialty Trackers (`/workspace/specialties`)
Supports 5 clinical specialty hubs:
1. Orthodontics (`ortho`)
2. Implantology (`implant`)
3. Prosthodontics (`prosth`)
4. Endodontics (`endo`)
5. Pediatric Dentistry (`pediatric`) — displays guardian authorization requirement.

## 5. Privacy-Safe Operations
- **Waiting Room Queue Display (`/workspace/clinic`)**: Masks patient names to initials (e.g., `N.V.A`), showing only ticket `#`, initials, time, and status. No phone numbers, addresses, or diagnoses.
- **DENHUB Lab Kanban (`/workspace/lab`)**: Horizontal 10-stage board with one-click stage advancement; orders carry internal patient code, tooth numbers, material, shade, and STL reference only (zero patient PII).
- **Non-Destructive Correction Requests (`/account`)**: Patients can submit clarification/correction requests without modifying signed EHR entries. Requests route to internal clinic notifications and map to `record_correction_requests` in production.
- **Granular Consents (`/account` → Privacy)**: Separate opt-in/withdrawal controls for base treatment records, imaging/DSD storage, chain-level sharing, and reminders/marketing.

## 6. Smart Tools Hub DT01–DT20 (`/tools`)
Twenty client-side calculators, trackers, and operational utilities organized into:
- **Consumer (`DT01`–`DT09`)**: Indicative cost estimators, dental journal (`denhub_dt05_journal_v1`), recall calendar, care prep checklists, and insurance co-pay estimators.
- **Clinical (`DT10`–`DT13`)**: FDI quick reference, appointment chair-time estimator, perio/recall interval guide, and lab turnaround helper.
- **Business (`DT14`–`DT20`)**: Chair utilization, ROI estimator, inventory reorder helper, lab pricing estimator, multi-branch benchmark, and staff productivity calculator.

Every tool carries an explicit **estimate / non-diagnostic** notice.
