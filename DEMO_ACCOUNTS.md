# Demo Accounts (V5.0.0-BETA — DEMO Mode Only)

All accounts below are fictional local demo identities. No real passwords exist, and switching is **disabled** when `envMode` is switched to `PRODUCTION` Guard mode.

| Account | Active Role(s) | Email (fictional) | Organization | Primary Workspaces |
| --- | --- | --- | --- | --- |
| Trần Gia Huy (Mẫu) | `family_manager`, `patient` | `patient@demo.denhub.local` | Oris Dental Group (Demo) | `/account`, `/booking`, `/tools` |
| BS. CKI Nguyễn Minh Lan (Demo) | `dentist`, `instructor` | `dentist@demo.denhub.local` | Oris Dental Group (Demo) | `/workspace/clinical-command`, `/workspace/odontogram`, `/workspace/imaging`, `/workspace/specialties` |
| Phạm Minh Tuấn (Demo) | `clinic_manager`, `receptionist`, `inventory_manager`, `accountant` | `clinic@demo.denhub.local` | Oris Dental Group (Demo) | `/workspace/clinic`, `/workspace/finance`, `/workspace/inventory`, `/workspace/crm` |
| KTV. Phạm Hùng (Demo) | `lab_manager`, `lab_technician` | `lab@demo.denhub.local` | Bắc Ninh Ceramic Lab Group (Demo) | `/workspace/lab` (zero-PII `BN-*` only) |
| Đỗ Thu Trang (Demo) | `supplier`, `marketplace_seller` | `supplier@demo.denhub.local` | Minh Đức Smile Center (Demo) | `/marketplace` (Products, RFQ, PO, AP) |
| Quản trị viên DENHUB (Demo) | `super_admin`, `platform_admin`, `chain_admin`, `insurance_partner` | `admin@demo.denhub.local` | Platform-wide | `/workspace/admin`, `/workspace/chain`, `/workspace/customer-zero`, `/workspace/geo` |

**Security note**: Remove the demo role switcher and synthetic seed dataset prior to live clinical production launch.
