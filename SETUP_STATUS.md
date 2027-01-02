# SETUP STATUS — DENHUB V7.1.0 & TIM MASTER OWNER V1.0

**Cập nhật:** Final Go-Live Closure (phiên bản giữ nguyên `7.1.0`)

## 1. Bảng trạng thái xác minh thực tế

| # | Hạng mục | Trạng thái | Bằng chứng thực tế |
|---|---|---|---|
| 1 | GitHub `main` (`taminhnghia/DENHUB`) | `VERIFIED_PUBLIC / NO_LOCAL_GIT` | Commit live: `436e3808b477dbf3adcb8cb88f7917bdc24e1666` (`feat(pwa): upgrade to v7.1 with robust chunk error recovery`, `2027-01-02T05:41:21Z`). Sandbox AIS không có `.git` nên **chưa** push được 4 bản vá closure cục bộ. |
| 2 | SQL cộng thêm V7.1 (`supabase/DENHUB_V7_1_FINAL_SETUP.sql`) | `AUDITED_HARDENED_IN_CODE / PENDING_LIVE_RUN` | Đối chiếu khớp 100% `007` (5 bảng / 10 policy) + `008` (4 bảng / 5 policy) + `geo_directory_entries` (1 bảng / 2 policy) = **10 bảng / 17 policy**. Đã bổ sung kiểm tra `auth.jwt() ->> 'aal' = 'aal2'` và `is_super_owner_mfa()`. Zero `DROP TABLE`/`TRUNCATE`/`DELETE`, không reset 68 bảng baseline. |
| 3 | Package manager & Lockfile | `STANDARDIZED_BUN` | Khóa duy nhất **`bun@1.4.5`** trong `package.json` + **`bun.lock`**. `bun install --frozen-lockfile --dry-run` PASS (`66ms`). Không tạo `package-lock.json` cạnh tranh. Chưa có `.github/workflows` trên GitHub. |
| 4 | Kích hoạt `SUPER_OWNER` (`taminhnghia.com@gmail.com`) | `HARDENED_IN_CODE / PENDING_LIVE_CLAIM` | Bổ sung `getInMemoryAuthAal()`, `claimTimSuperOwnerRpc()`, thẻ kích hoạt 3 chốt (Email xác minh + UUID + TOTP MFA `AAL2`) trên `/admin/owner`, và khóa `AAL2` trong PostgreSQL RPC `claim_tim_super_owner()`. |
| 5 | Dữ liệu nha khoa thật từ Supabase | `BLOCKED_LIVE_DB_ACCESS` | `https://hedpqmuqjtsowjvnagth.supabase.co/auth/v1/health` trả HTTP `401` (reachable, cần `apikey`). Sandbox không có `DATABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`. Live `/api/health` báo `database: NOT_CONFIGURED`. |
| 6 | Bản đồ nền độc lập & tile servers | `REACHABLE_LIVE / BROWSER_QA_PENDING` | `https://tiles.openfreemap.org/styles/liberty` → HTTP `200`; `https://tile.openstreetmap.org/6/50/28.png` → HTTP `200`; `/map` → HTTP `200`. |
| 7 | Chunks & PWA trên Vercel Production | `VERIFIED_HTTP_LIVE` | Live `https://denhub-iota.vercel.app/` (commit `436e3808b477`): `index-t-t84Y2T.js`, `index-BgaFkhQJ.css`, `SmartMapPage-CExpeJCs.js`, `MapLibreCanvas-YSiyuBvJ.js`, `LeafletFallbackCanvas-DycVlHnE.js`, `manifest.webmanifest`, `sw.js` đều HTTP **`200`**. `sw.js` có `denhub-v7.1`, `cleanupOutdatedCaches`, `skipWaiting`, `clientsClaim`, `NetworkOnly`, `NetworkFirst`, `StaleWhileRevalidate`. Đủ 5 HTTP security headers. |
| 8 | Chrome Desktop / Mobile (Console, Network, visual) | `BLOCKED_NO_HEADLESS_BROWSER` | Sandbox không có trình duyệt headless / Playwright để bắt Console, Network thực tế và ảnh chụp Desktop/Mobile. |
| 9 | Lint / Test / Build cục bộ | `PASS` | `bun run test`: **37 PASS / 0 FAIL**; `lint_applet` (`tsc --noEmit`): **PASS**; `compile_applet` (Vite + PWA): **Build succeeded**. |
| 10 | Triển khai Vercel Production (`denhub-iota.vercel.app`) | `LIVE_V7_1_NEEDS_CLOSURE_REDEPLOY` | Production đang chạy commit `436e3808b477` (chưa có bản vá closure `api/health.ts` V7.1.0 + `AAL2` MFA UI/RPC). Sandbox không có Vercel/GitHub token để push/redeploy. |
| 11 | PayOS Live Webhook (`/api/webhooks/payos`) | `LOCKED_VERIFIED_LIVE` | Probe thật `POST https://denhub-iota.vercel.app/api/webhooks/payos` trả HTTP **`503`** (`"locked":true`). `GET` trả `405`. |
| 12 | Tiếp nhận bệnh nhân thật (`patient_intake_gate`) | `LOCKED_VERIFIED_LIVE` | Live `/api/health` xác nhận `"patientIntakeLocked": true`. |

## 2. Gói cấu hình & bước thực thi duy nhất còn lại cho MIT / TIM

1. **Đồng bộ 4 file closure mới lên GitHub `main`** (`api/health.ts`, `supabase/DENHUB_V7_1_FINAL_SETUP.sql`, `src/services/supabaseAuth.ts`, `src/pages/workspace/OwnerControlCenterPage.tsx`, `package.json`, `tests/denhub.test.ts`, và 4 file docs), chạy:
   ```bash
   bun install --frozen-lockfile && bun run test && bun run lint && bun run build
   ```
   Sau khi push, Vercel tự redeploy `https://denhub-iota.vercel.app/`.
2. **Chạy SQL cộng thêm duy nhất trên Supabase (`hedpqmuqjtsowjvnagth.supabase.co`):** mở SQL Editor và chạy **`supabase/DENHUB_V7_1_FINAL_SETUP.sql`** (KHÔNG chạy `DENHUB_PRODUCTION_SETUP.sql`, KHÔNG reset DB). Kiểm tra truy vấn cuối trả `rls_enabled = true` cho cả **10 bảng**.
3. **Bổ sung biến môi trường Encrypted trên Vercel:** `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET_MEDICAL` (và `VITE_APP_ENV=PRODUCTION`, giữ `PAYOS_LIVE_ENABLED=false`, `PATIENT_INTAKE_LOCKED=true`).
4. **Kích hoạt `SUPER_OWNER`:** đăng nhập `/onboarding` bằng `taminhnghia.com@gmail.com` (đã xác minh email), bật & xác minh TOTP MFA (`AAL2`), sau đó mở `/admin/owner` và bấm **Liên kết SUPER_OWNER**.
5. **Nạp dữ liệu thật & QA trình duyệt:** nạp cơ sở nha khoa Việt Nam có nguồn xác minh vào `public.geo_directory_entries` (hoặc `branches`), rồi kiểm tra trực tiếp `/map`, Console/Network, và `/api/health` (kỳ vọng `"version":"DENHUB V7.1.0 + TIM Owner V1.0"`) trên Chrome Desktop & Mobile.
