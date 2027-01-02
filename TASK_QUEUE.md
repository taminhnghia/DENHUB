# TASK_QUEUE.md — DENHUB V7.1

## Hoàn thành trong mã nguồn (AIS)
- [x] **V7.0 nền tảng:** 4 hub thống nhất, One ID, PWA icons, Light/Dark mode, TIM Master Owner V1.0, `/api/health`, `/api/ai/assistant`, `/api/webhooks/payos` (khóa HTTP 503), khóa `patient_intake_gate = FALSE`
- [x] **V7.1 P0 Map Recovery:** `MapErrorBoundary`, sửa stale closures, `ResizeObserver` + `resize()`/`invalidateSize()`, watchdog 6s, Leaflet `zoomend` re-clustering, XSS-safe tooltip
- [x] **V7.1 Real Geo Loader:** `supabaseGeoLoader.ts` fail-closed ở `PRODUCTION` (`geo_directory_entries` → `branches`, không fallback Demo)
- [x] **V7.1 Timezone-Safe Dates:** bỏ `'2026-12-26'`, dùng `Asia/Ho_Chi_Minh` (`getTodayVietnamDate()`, `isValidIsoDate()`)
- [x] **V7.1 Nestra UX & VI/EN sạch:** `GEO_EXTENDED_UI`, mobile bottom sheet `bottom-14`, nút chia sẻ, bộ chọn ngày, nhãn nguồn/xác minh trung thực
- [x] **V7.1 PWA Cache Recovery:** `cacheId: 'denhub-v7.1'`, `cleanupOutdatedCaches`, `NetworkOnly` `/api/*` & `*.supabase.co`, `NetworkFirst` navigation, tile TTL ngắn, `PWAUpdatePrompt`, bounded `ChunkLoadError` recovery
- [x] **V7.1 SQL cộng thêm duy nhất:** `supabase/DENHUB_V7_1_FINAL_SETUP.sql`
- [x] Nâng `package.json` lên `7.1.0` & đồng bộ toàn bộ tài liệu V7.1

## Tồn đọng cần GitHub / Vercel / Supabase live hoặc TIM thực hiện
- [ ] **Git Sync:** Đối chiếu/merge có kiểm soát với `origin/main` (PR #1 / `dfb2f8e1`) và commit lên GitHub
- [ ] **Lockfile Alignment:** Tạo/đồng bộ `package-lock.json` nếu CI dùng `npm ci` (hiện đang dùng `bun.lock`)
- [ ] **Supabase SQL:** Chạy `supabase/DENHUB_V7_1_FINAL_SETUP.sql` trên `hedpqmuqjtsowjvnagth.supabase.co` (không reset DB, không chạy lại 68 bảng)
- [ ] **Real Geo Data:** Nạp danh bạ cơ sở nha khoa Việt Nam thật có nguồn xác minh vào `geo_directory_entries` / `branches`
- [ ] **Owner Claim:** Xác minh email + bật TOTP MFA cho `taminhnghia.com@gmail.com` rồi gọi RPC `claim_tim_super_owner()`
- [ ] **Vercel Env & Deploy:** Import `.env.vercel.import.example` (Encrypted), deploy `denhub-iota.vercel.app`, kiểm tra `/api/health`
- [ ] **Live Desktop/Mobile QA:** Chụp và kiểm tra bản đồ MapLibre/Leaflet + PWA update prompt trên thiết bị thật
- [ ] **Edge Protection, SMTP/VAPID, PayOS & Clinical Gate:** Rate-limit `owner_recovery_requests`, SMTP/Resend, VAPID keys, xác minh HMAC PayOS live, audit bảo mật/pháp lý trước khi mở `patient_intake_gate`
