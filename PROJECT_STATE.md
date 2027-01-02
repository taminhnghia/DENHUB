# PROJECT_STATE.md — DENHUB V7.1

**Cập nhật:** V7.1 (`package.json` `7.1.0`) + TIM Master Owner Standard V1.0

## 1. Snapshot hiện tại (trong workspace AIS cục bộ)
- **Kiến trúc:** 4 hub thống nhất (**DENHUB Life**, **DENHUB Clinic**, **DENHUB Trade**, **DENHUB Control**) + 12 phân hệ nghiệp vụ + One ID contract.
- **Bản đồ V7.1 (đã khôi phục ở tầng mã nguồn):**
  - `MapErrorBoundary` bọc lazy-loaded map chunks.
  - `MapLibreCanvas` (OpenFreeMap mặc định) và `LeafletFallbackCanvas` (OSM dự phòng): latest-callback refs, `ResizeObserver` + `rAF` `resize()`/`invalidateSize()`, phân biệt lỗi tile rời rạc vs lỗi fatal, watchdog 6s, `zoomend` dynamic re-clustering, XSS-safe tooltip (`textContent`).
  - `supabaseGeoLoader.ts` fail-closed ở `PRODUCTION` (chỉ đọc `geo_directory_entries`, rồi `branches`; không bao giờ fallback Demo).
  - `availabilityService.ts` dùng múi giờ `Asia/Ho_Chi_Minh` (`getTodayVietnamDate()`, `isValidIsoDate()`).
  - `SmartMapPage.tsx` + `Clinic360Drawer.tsx`: UX kiểu Nestra (desktop split view, mobile bottom sheet `bottom-14` trên nav bar `56px`), nút chia sẻ, chọn ngày, nhãn nguồn/xác minh trung thực, VI/EN thuần từ `GEO_EXTENDED_UI`.
- **PWA V7.1 & Theme:** `cacheId: 'denhub-v7.1'`, `cleanupOutdatedCaches`, `skipWaiting`, `clientsClaim`, `NetworkOnly` cho `/api/*` & `*.supabase.co`, `NetworkFirst` cho navigation, cache TTL ngắn chỉ cho OpenFreeMap/OSM tiles, `PWAUpdatePrompt.tsx`, và bounded `ChunkLoadError` recovery (`denhub_chunk_reload_v7_1`, tối đa 1 lần/phiên).
- **Serverless APIs (`/api/*`):** `/api/health.ts`, `/api/webhooks/payos.ts` (khóa HTTP `503`), `/api/ai/assistant.ts` (Gemini tùy chọn, `store: false`).
- **Database SQL:**
  - `supabase/DENHUB_PRODUCTION_SETUP.sql` (68 bảng baseline, giữ nguyên, không chạy lại).
  - `supabase/DENHUB_V7_1_FINAL_SETUP.sql` (file cộng thêm duy nhất hợp nhất `007`, `008` và `public.geo_directory_entries`; 10 bảng bật RLS; single `BEGIN;...COMMIT;`; zero `DROP TABLE`; zero dữ liệu giả).

## 2. Trạng thái đồng bộ & dịch vụ thật
- **GitHub (`taminhnghia/DENHUB`):** `EXISTS_EXTERNALLY / NO_LOCAL_GIT` — sandbox AIS không chứa `.git`, không thể pull/inspect PR #1 (`dfb2f8e1`) hoặc push.
- **Lockfile:** repository dùng `bun.lock`, chưa có `package-lock.json`.
- **Vercel (`denhub-iota.vercel.app`):** `NOT_RUN_IN_SANDBOX`.
- **Supabase (`hedpqmuqjtsowjvnagth.supabase.co`):** `NOT_RUN_IN_SANDBOX` — chờ chạy `DENHUB_V7_1_FINAL_SETUP.sql` và nạp dữ liệu cơ sở nha khoa thật.
- **Desktop/Mobile live screenshots:** `NOT_RUN_IN_SANDBOX`.
- **TIM `SUPER_OWNER`:** `PENDING_VERIFICATION`.
- **PayOS / Patient Intake:** Cả hai đang khóa an toàn.
