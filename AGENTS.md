# AGENTS.md — DENHUB Coordination Contract (MIT – KEI – AIS)

## Official Targets
- **GitHub Source of Truth:** `https://github.com/taminhnghia/DENHUB` (branch `main`)
- **Production URL:** `https://denhub-iota.vercel.app/`
- **Supabase Project (existing, DO NOT reset or replace):** `https://hedpqmuqjtsowjvnagth.supabase.co`
- **Master Owner:** `TIM` (`taminhnghia.com@gmail.com`) — Role `SUPER_OWNER` (see `TIM_OWNER_STANDARD.md`)

## Hard Rules for All AI Agents
1. **Sync before editing:** When working in a git-connected environment, pull latest `origin/main` first and inspect recent PRs/commits (e.g., PR #1 / `dfb2f8e1`). Never overwrite newer GitHub commits with older snapshots.
2. **Never reset the database:** Do not re-run `supabase/DENHUB_PRODUCTION_SETUP.sql` (68-table baseline) on an initialized database. Only author additive, backward-compatible migrations (`007`, `008`, ...).
3. **Zero secrets in code or git:** Use `.env.vercel.import.example` for template keys only; real secrets belong strictly in Vercel Encrypted env vars / server runtime.
4. **Master Owner protection:** Never grant `SUPER_OWNER` from an unverified browser email, never allow self-registration as admin/owner, never let subordinates delete/lock/demote `SUPER_OWNER`, and never bypass patient privacy/RLS.
5. **Fail-closed safety locks:** Keep `PAYOS_LIVE_ENABLED=false` (HTTP 503 webhook lock) and `patient_intake_gate.allow_real_patient_intake=FALSE` until verified live and signed off.
6. **Honest status reporting:** Never claim git commits, PR merges, live deploys, live DB queries, or ownership transfers succeeded without tool output proving it.
7. **Verification gate before handoff:** Run `npm test`, `npm run lint` (`tsc --noEmit`), and `npm run build`.

## Key Documentation
- `TIM_OWNER_STANDARD.md` — Ownership & 8-tier RBAC rules
- `PROJECT_STATE.md` — Current verified codebase & service snapshot
- `AI_HANDOVER.md` — Latest handoff notes between MIT, KEI, and AIS
- `TASK_QUEUE.md` — Prioritized remaining actions
- `GO_LIVE_CHECKLIST.md` — Deployment, verification, and rollback steps
