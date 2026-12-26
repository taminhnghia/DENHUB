# DENHUB — Unified Dental Ecosystem Platform (V1.0)

**Kết nối nha khoa. Nâng tầm nụ cười.**  
*Connecting Dentistry. Elevating Smiles.*

DENHUB is a multi-tenant dental ecosystem foundation connecting consumers, patients, family accounts, dentists, clinics, dental chains, laboratories, suppliers, academies, insurance partners, and platform administrators in one application.

## Development Strategy
`CODE FIRST – SERVICES LAST – ONE-TIME SETUP – GO LIVE`

## Quick Start
```bash
npm install
npm run dev      # Local development on port 3000
npm run lint     # TypeScript type check
npm run build    # Production build (Vercel-ready)
```

## Demo vs Production Notice
This V1.0 build ships in **DEMO** mode with deterministic synthetic data stored locally in browser storage (`localStorage` key `denhub_demo_state_v1`).
- No real patient data is used.
- Payment (PayOS), email/SMS, external map tiles, DICOM viewer, e-Invoice, and live AI providers are **not** connected yet and are clearly labeled as simulated or awaiting configuration.
- Use the **Production Guard Preview** toggle to verify demo bypasses and simulated payments are locked down.
- See `MODULE_MATRIX.md`, `DEMO_ACCOUNTS.md`, `INTEGRATION_GUIDE.md`, and `PRODUCTION_CHECKLIST.md` for full details.
