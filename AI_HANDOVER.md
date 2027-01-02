# AI_HANDOVER.md — MIT ↔ KEI ↔ AIS Handover Log

## Phiên bàn giao gần nhất (AIS → MIT / KEI / TIM)
- **Phiên bản:** `DENHUB V7.1` (`package.json` `7.1.0`) + `TIM Master Owner Standard V1.0`
- **Commit SHA (từ sandbox AIS):** Không có — thư mục AIS không phải Git repository (`NO_GIT_REPO`).
- **PR #1 / commit `dfb2f8e1`:** Chưa thể đọc/đối chiếu trực tiếp từ sandbox AIS.

## Việc AI tiếp theo (MIT/KEI) cần làm đầu tiên khi đồng bộ GitHub
1. `git fetch origin && git status` trên `https://github.com/taminhnghia/DENHUB`.
2. So sánh diff giữa nhánh `main` (PR #1 / `dfb2f8e1`) và bản cập nhật V7.1; **ưu tiên giữ thay đổi mới trên `main`**, merge có kiểm soát các file V7.1 trọng tâm:
   - Bản đồ: `src/components/map/MapErrorBoundary.tsx`, `MapLibreCanvas.tsx`, `LeafletFallbackCanvas.tsx`, `Clinic360Drawer.tsx`, `src/pages/public/SmartMapPage.tsx`, `src/services/geo/availabilityService.ts`, `src/services/geo/supabaseGeoLoader.ts`, `src/types/geo.ts`, `src/i18n/geoTranslations.ts`.
   - PWA & phục hồi chunk: `vite.config.ts`, `src/components/ui/PWAUpdatePrompt.tsx`, `src/main.tsx`, `src/App.tsx`.
   - Database cộng thêm duy nhất: `supabase/DENHUB_V7_1_FINAL_SETUP.sql` (kèm giữ nguyên `007`, `008`, `DENHUB_PRODUCTION_SETUP.sql`).
   - API & V7.0 nền tảng: `api/health.ts`, `api/ai/assistant.ts`, `api/webhooks/payos.ts`, `src/services/supabaseDataClient.ts`, `src/services/timOwner.ts`, `src/pages/workspace/OwnerControlCenterPage.tsx`, `CmsAdminPage.tsx`, `SystemSetupPage.tsx`.
3. Kiểm tra lại lockfile (hiện có `bun.lock`, chưa có `package-lock.json`; cân nhắc đồng bộ nếu CI cần `npm ci`).
4. Chạy `npm test && npm run lint && npm run build`.
5. Commit, push nhánh/PR theo quy trình repo và deploy Vercel Preview/Production.
6. Kiểm thử live `/api/health`, `/map` (desktop & mobile), và `PWAUpdatePrompt` trên `https://denhub-iota.vercel.app/`.
