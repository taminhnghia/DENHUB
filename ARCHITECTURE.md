# DENHUB Architecture

- **Frontend Stack**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide icons, Zod validation, Recharts.
- **Routing**: Client-side History API routing supporting all public consumer routes and `/workspace/*` operational modules, paired with `vercel.json` SPA rewrites.
- **State & Demo Persistence**: `src/services/store.tsx` wraps a deterministic seeded dataset (`src/data/seedData.ts`) with a `localStorage` overlay for instant mutation persistence and one-click reset.
- **Authorization Layer**: `src/services/authz.ts` defines 25 roles, workspace groups, least-privilege permission tokens, clinical record guards, and tenant isolation checks.
- **Internationalization**: `src/i18n/translations.ts` provides a centralized 6-language dictionary (`vi`, `en`, `zh-CN`, `ja`, `ko`, `es`) with Vietnamese as the source language.
- **Integration Adapters**: `src/services/adapters.ts` defines adapter contracts and honest runtime status for Supabase, PayOS, SMTP/Resend, SMS, MapLibre/OSM, AI, DICOM, e-Invoice, and Shipping.
- **Database Migration**: `supabase/migrations/001_denhub_schema.sql` prepares normalized PostgreSQL tables, exclusion constraints for conflict-free booking, non-negative inventory checks, and RLS policies.
