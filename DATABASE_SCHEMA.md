# DENHUB Database Schema Overview

Migration file: `supabase/migrations/001_denhub_schema.sql`

```text
organizations 1──* branches 1──* chairs
organizations 1──* organization_members *──1 users 1──1 profiles
organization_members *──1 roles *──* permissions
organizations 1──* patients 1──* patient_relationships
patients 1──* appointments *──1 practitioners (EXCLUDE overlap on chair & practitioner)
patients 1──* clinical_encounters 1──* medical_records (parent_record_id amendment chain)
patients 1──* dental_charts 1──* tooth_observations
patients 1──* treatment_plans 1──* treatment_items
patients 1──* medical_images (private bucket storage_path)
patients 1──* consents
patients 1──* invoices 1──* payments 1──* refunds
organizations 1──* inventory_lots (CHECK quantity >= 0) 1──* stock_movements
branches 1──* equipment 1──* maintenance_records
organizations 1──* lab_orders (patient_code only — minimal PII)
organizations 1──* insurance_claims (manual review only)
audit_logs | feature_flags | system_settings | notifications
```

Row-Level Security (RLS) is enabled on all tenant-scoped clinical and financial tables.
