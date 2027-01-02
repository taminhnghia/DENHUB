# AGENTS.md — DENHUB Coordination Contract (MIT – KEI – AIS)

## Official Targets
- **GitHub Source of Truth:** `https://github.com/taminhnghia/DENHUB` (branch `main`)
- **Production URL:** `https://denhub-iota.vercel.app/`
- **Supabase Project (existing, DO NOT reset or replace):** `https://hedpqmuqjtsowjvnagth.supabase.co`
- **Master Owner:** `TIM` (`taminhnghia.com@gmail.com`) — Role `SUPER_OWNER` (see `TIM_OWNER_STANDARD.md`)
- **Current Codebase Target:** `DENHUB V7.1` (`package.json` `7.1.0`)

## Hard Rules for All AI Agents
1. **Sync before editing:** When working in a git-connected environment, pull latest `origin/main` first and inspect recent PRs/commits (e.g., PR #1 / `dfb2f8e1`). Never overwrite newer GitHub commits with older snapshots.
2. **Never reset the database:** Do not re-run `supabase/DENHUB_PRODUCTION_SETUP.sql` (68-table baseline) on an initialized database. Only execute additive SQL (`supabase/DENHUB_V7_1_FINAL_SETUP.sql` consolidating `007`, `008`, and `geo_directory_entries`).
3. **Fail-closed real geo data:** Never silently fall back to Demo clinics in `PRODUCTION`. Empty Supabase results must render an honest empty state over the Vietnam base map.
4. **Zero secrets in code or git:** Use `.env.vercel.import.example` for template keys only; real secrets belong strictly in Vercel Encrypted env vars / server runtime.
5. **Master Owner protection & safety locks:** Keep `PAYOS_LIVE_ENABLED=false` (HTTP 503 webhook lock) and `patient_intake_gate.allow_real_patient_intake=FALSE` until verified live and signed off.
6. **Honest status reporting:** Never claim git commits, PR merges, live deploys, live DB queries, real facility counts, or browser screenshots succeeded without tool output proving it.
7. **Verification gate before handoff:** Run `npm test`, `npm run lint` (`tsc --noEmit`), and `npm run build`.

## Key Documentation
- `TIM_OWNER_STANDARD.md`, `PROJECT_STATE.md`, `AI_HANDOVER.md`, `TASK_QUEUE.md`, `GO_LIVE_CHECKLIST.md`, `PRODUCTION_BLOCKERS.md`, `SETUP_STATUS.md`, `SECURITY_REPORT.md`.
