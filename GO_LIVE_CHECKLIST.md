# GO-LIVE CHECKLIST — DENHUB V7.1.0

> Cập nhật theo kết quả kiểm tra trực tiếp `https://denhub-iota.vercel.app/` và GitHub `main` (`436e3808b477`).

## A. Đã xác minh LIVE / Cục bộ
- [x] GitHub `main` đang có V7.1 (`436e3808b477dbf3adcb8cb88f7917bdc24e1666`).
- [x] Chuẩn hóa package manager duy nhất: **`bun@1.4.5` + `bun.lock`** (`bun install --frozen-lockfile --dry-run` PASS).
- [x] Vercel Production `/` & `/map` HTTP `200`, đủ 5 HTTP security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- [x] Lazy chunks live HTTP `200`: `SmartMapPage-CExpeJCs.js`, `MapLibreCanvas-YSiyuBvJ.js`, `LeafletFallbackCanvas-DycVlHnE.js`, `manifest.webmanifest`, `sw.js`.
- [x] `sw.js` live có `denhub-v7.1`, `cleanupOutdatedCaches`, `skipWaiting`, `clientsClaim`, `NetworkOnly` (`/api/*`, `supabase.co`), `NetworkFirst` (navigation), `StaleWhileRevalidate` (OpenFreeMap/OSM tiles).
- [x] Tile servers reachable: OpenFreeMap Liberty (`200`) & OSM tile (`200`).
- [x] PayOS webhook live `POST /api/webhooks/payos` trả HTTP **`503`** (`locked: true`).
- [x] `patientIntakeLocked: true` xác minh live qua `GET /api/health`.
- [x] `DENHUB_V7_1_FINAL_SETUP.sql` khớp 100% `007` + `008` + `geo_directory_entries` (10 bảng / 17 policy RLS), đã gia cố `AAL2` MFA trong `claim_tim_super_owner()`.
- [x] `bun run test` (**37 PASS / 0 FAIL**), `tsc --noEmit` (**PASS**), `vite build` (**PASS**).

## B. Blocker / Việc cần MIT & TIM thực hiện để đóng Go-Live V7.1.0
- [ ] **Push bản vá closure lên GitHub `main` & Vercel redeploy** (để `/api/health` báo `DENHUB V7.1.0 + TIM Owner V1.0` và có UI + SQL guard `AAL2` MFA).
- [ ] **Cấu hình Vercel Env Encrypted:** `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET_MEDICAL` (hiện live `/api/health` báo `database: NOT_CONFIGURED`).
- [ ] **Chạy `supabase/DENHUB_V7_1_FINAL_SETUP.sql`** trên `hedpqmuqjtsowjvnagth.supabase.co` (**KHÔNG** reset 68 bảng baseline). Xác nhận cả 10 bảng `rls_enabled = true`.
- [ ] **Kích hoạt `SUPER_OWNER`:** đăng nhập `taminhnghia.com@gmail.com` đã xác minh email → bật & xác minh TOTP MFA (`AAL2`) trên `/onboarding` → bấm **Liên kết SUPER_OWNER** tại `/admin/owner`.
- [ ] **Nạp dữ liệu cơ sở nha khoa thật** có nguồn xác minh vào `public.geo_directory_entries` (hoặc `public.branches`).
- [ ] **Kiểm tra Chrome Desktop & Mobile thật** (`/map`, Console, Network, tile requests, PWA cache, `MapLibre` ↔ `Leaflet` fallback, xoay màn hình, bottom sheet).
- [ ] **Kiểm thử RLS âm & Storage private** (6 bucket y tế trả `403` cho anon/cross-org).
- [ ] **Tùy chọn sau Go-Live cốt lõi:** SMTP/Resend, VAPID Web Push, rate-limit/CAPTCHA cho `owner_recovery_requests`, GitHub Actions CI chạy `bun`.

## C. Giữ khóa bắt buộc cho đến khi đủ điều kiện bảo mật & pháp lý
- [x] `PAYOS_LIVE_ENABLED=false` (khóa HTTP `503` — chỉ mở sau test chữ ký HMAC thật).
- [x] `patient_intake_gate.allow_real_patient_intake=FALSE` (chỉ mở sau audit bảo mật độc lập & phê duyệt pháp lý).

## D. Rollback an toàn
1. **Frontend/API (Vercel):** Promote lại deployment `436e3808b477` hoặc bản xanh trước đó.
2. **DB:** `DENHUB_V7_1_FINAL_SETUP.sql` hoàn toàn additive/idempotent, không `DROP TABLE`.
