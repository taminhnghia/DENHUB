# CHANGELOG — DENHUB

## V7.1 — Production Finalization & Map Recovery (`package.json` `7.1.0`)

### Sửa lỗi & Khôi phục P0
- **Khôi phục động cơ bản đồ (`MapErrorBoundary`, `MapLibreCanvas`, `LeafletFallbackCanvas`):**
  - Thêm `src/components/map/MapErrorBoundary.tsx` để bắt lỗi React/WebGL/chunk và cho phép thử lại hoặc chuyển sang Leaflet.
  - Sửa stale closures bằng latest-callback refs trong cả hai engine.
  - Gắn `ResizeObserver` + `rAF` gọi `map.resize()` / `map.invalidateSize()` khắc phục triệt để lỗi bản đồ trắng/cắt trên mobile và chế độ toàn màn hình.
  - Phân biệt lỗi tải tile rời rạc với lỗi khởi tạo nghiêm trọng trong MapLibre, bổ sung watchdog 6 giây.
  - Bổ sung lắng nghe `zoomend` trong `LeafletFallbackCanvas` để phân cụm lại động; tạo tooltip an toàn bằng `textContent`.
- **Loại bỏ ngày cứng `'2026-12-26'`:** thêm `VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh'`, `getTodayVietnamDate()`, `isValidIsoDate()` trong `availabilityService.ts`, áp dụng cho `SmartMapPage`, `Clinic360Drawer`, `BookingPage` và tóm tắt cục bộ `AiAssistantPage`.

### Thêm mới & Nâng cấp
- **Real Geo Loader fail-closed (`src/services/geo/supabaseGeoLoader.ts`):** ở `PRODUCTION`, chỉ truy vấn `geo_directory_entries` rồi `branches`, không bao giờ tự rơi về dữ liệu Demo; bổ sung `'geo_directory_entries'` vào `ALLOWED_TABLES`.
- **UX Bản đồ kiểu Nestra & Song ngữ VI/EN sạch:** bổ sung `GEO_EXTENDED_UI` trong `src/i18n/geoTranslations.ts`, mobile bottom sheet thu gọn nằm trên thanh nav `56px` (`bottom-14`), nút chia sẻ phòng khám, bộ chọn ngày và nhãn nguồn/xác minh trung thực trong `Clinic360Drawer`.
- **PWA V7.1 Cache Recovery:** cấu hình `cacheId: 'denhub-v7.1'`, `cleanupOutdatedCaches`, `skipWaiting`, `clientsClaim`, `NetworkOnly` cho `/api/*` và `*.supabase.co`, `NetworkFirst` cho navigation, cache TTL ngắn chỉ cho OpenFreeMap/OSM tiles (`vite.config.ts`); thêm `src/components/ui/PWAUpdatePrompt.tsx` và cơ chế tự phục hồi `ChunkLoadError` / `vite:preloadError` tối đa 1 lần/phiên (`src/main.tsx`).
- **SQL cộng thêm duy nhất (`supabase/DENHUB_V7_1_FINAL_SETUP.sql`):** hợp nhất `007`, `008` và bảng `public.geo_directory_entries` (single `BEGIN;...COMMIT;`, zero `DROP TABLE`, zero dữ liệu giả, bật RLS đầy đủ).

---

## V7.0 + TIM Master Owner Standard V1.0

### Thêm mới
- **4 Hub thống nhất & One ID**: `src/config/ecosystemHubs.ts`, tổ chức lại `WorkspaceLauncher` và `WorkspaceShell` theo `DENHUB Life`, `DENHUB Clinic`, `DENHUB Trade`, `DENHUB Control`.
- **PWA**: cài `vite-plugin-pwa`, tạo icon PNG thật (`pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`), thêm `usePWAInstall`, `PWAInstallButton`, `OfflineIndicator`.
- **TIM Master Owner Standard V1.0**: migration `008_tim_master_owner_v1.sql`, `src/services/timOwner.ts`, `/admin/owner` (`OwnerControlCenterPage.tsx`).
- **Tính năng Production V7.0**: migration `007_denhub_v7_cms_promotions_one_id.sql`, `supabaseDataClient.ts`, `pushNotifications.ts`, `CmsAdminPage.tsx`, `api/webhooks/payos.ts` (khóa HTTP `503`), `api/health.ts` (5 trạng thái), `api/ai/assistant.ts` (Gemini tùy chọn, `store: false`), `useTheme.ts` (Light/Dark).
- Bảo toàn nguyên vẹn `supabase/DENHUB_PRODUCTION_SETUP.sql` (68 bảng baseline).
