# Role & Permission Matrix (25 Roles)

Source of truth: `src/services/authz.ts`

- **Consumer**: `guest`, `patient`, `family_manager` — Public discovery, self/family records (explicit consent), booking, consent signing.
- **Clinical**: `dentist` (EHR read/write/sign, odontogram, imaging, lab create, AI assist), `dental_assistant` (read EHR, imaging upload, sterilization log), `receptionist` (register, appointments, waiting queue), `treatment_coordinator` (plans, CRM).
- **Finance**: `cashier` (POS, collect), `accountant` (finance, invoices, financial reports).
- **Management**: `clinic_manager`, `clinic_owner`, `branch_manager`, `chain_admin`.
- **Supply Chain**: `inventory_manager`, `procurement_manager`, `supplier`, `marketplace_seller`.
- **Laboratory**: `lab_technician`, `lab_manager` — Minimum-necessary `patientCode` only, never full patient PII.
- **Education & Partners**: `instructor`, `student`, `insurance_partner` (manual claim review only), `customer_support`.
- **Platform**: `platform_admin`, `super_admin`.

Tenant isolation checks apply on every clinical and financial domain.
