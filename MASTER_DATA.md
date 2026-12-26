# DENHUB Master Data Catalog

Managed in `/workspace/master-data` with CSV export:
- **Specialties (10)**: general, preventive, orthodontics, implant, prosthodontics, endodontics, periodontics, pediatric, oral_surgery, cosmetic.
- **Dental Services (10 featured codes)**: GEN-001 to COS-001 with durations, indicative VND ranges, warranty months, and step-by-step protocols.
- **Regions (7 Vietnam hubs)**: TP. Hồ Chí Minh, Hà Nội, Đà Nẵng, Hải Phòng, Cần Thơ, Nha Trang, Huế.
- **Organizations (12 demo)**: chains, clinics, hospital, lab, academy.
- **Roles (25)** & Permission Domains: defined in `src/services/authz.ts`.
- **Languages (6)**: `vi` (source), `en`, `zh-CN`, `ja`, `ko`, `es`.
- **Currency**: VND (integer-safe calculations).
- **Tooth Numbering**: ISO/FDI (permanent 11–48, primary 51–85).
