# DENHUB V7.1 — Unified Production Dental Ecosystem

Hệ sinh thái nha khoa thống nhất **DENHUB** (tổ chức thành 4 hub: **DENHUB Life**, **DENHUB Clinic**, **DENHUB Trade**, **DENHUB Control**), tích hợp **One ID**, **PWA V7.1** (tự làm sạch cache cũ), **Bản đồ thông minh Việt Nam** (MapLibre GL + Leaflet fallback có Error Boundary), bảo mật **Supabase Auth / TOTP MFA / RLS**, và chuẩn **TIM Master Owner Standard V1.0**.

- Repository mục tiêu: `https://github.com/taminhnghia/DENHUB`
- Production URL mục tiêu: `https://denhub-iota.vercel.app/`
- Supabase Project hiện hữu: `https://hedpqmuqjtsowjvnagth.supabase.co` (**không** tạo project mới, **không** chạy lại SQL khởi tạo 68 bảng)

## Các điểm nổi bật V7.1 & TIM Owner V1.0

- **Khôi phục động cơ bản đồ (P0):** `MapErrorBoundary`, `ResizeObserver` + `resize()`/`invalidateSize()`, sửa lỗi stale closure, phân biệt lỗi tile thoáng qua với lỗi khởi tạo nghiêm trọng, và phân cụm lại động trên Leaflet khi `zoomend`.
- **Dữ liệu bản đồ thật fail-closed:** ở chế độ `PRODUCTION`, `loadProductionGeoEntities()` chỉ truy vấn `public.geo_directory_entries` (và dự phòng sang bảng thật `public.branches`), **không** bao giờ tự rơi về dữ liệu Demo; bản đồ nền Việt Nam vẫn hiển thị bình thường khi chưa có dòng dữ liệu.
- **Ngày giờ chuẩn Việt Nam (`Asia/Ho_Chi_Minh`):** thay thế toàn bộ giá trị ngày cố định `'2026-12-26'` ở luồng bản đồ, tình trạng lịch trống, đặt lịch và tóm tắt vận hành.
- **UX kiểu Nestra & Song ngữ VI/EN sạch:** desktop split view, mobile bottom sheet thu gọn nằm phía trên thanh điều hướng đáy `56px`, nút chia sẻ phòng khám, bộ chọn ngày và từ điển VI/EN đầy đủ (`GEO_EXTENDED_UI`).
- **PWA V7.1 cache recovery:** `cacheId: 'denhub-v7.1'`, `cleanupOutdatedCaches`, `NetworkOnly` cho `/api/*` & `*.supabase.co`, `NetworkFirst` cho navigation, cache TTL ngắn chỉ cho OpenFreeMap/OSM tiles, `PWAUpdatePrompt` và cơ chế tự reload có giới hạn khi lỗi `ChunkLoadError` (tối đa 1 lần/phiên).
- **SQL cộng thêm duy nhất:** `supabase/DENHUB_V7_1_FINAL_SETUP.sql` hợp nhất an toàn `007`, `008` và bảng `public.geo_directory_entries` trong một transaction (`BEGIN;...COMMIT;`), không `DROP TABLE`, không dữ liệu giả.
- **Khóa an toàn mặc định:** PayOS webhook (`/api/webhooks/payos.ts`) khóa HTTP `503`; cổng tiếp nhận bệnh nhân thật (`patient_intake_gate`) khóa `FALSE`.

## Phát triển & Kiểm thử cục bộ

Repository chuẩn hóa duy nhất một package manager là **`bun` (`bun@1.4.5`)** với lockfile **`bun.lock`** (đã khớp Vercel Production; **không** tạo thêm `package-lock.json` cạnh tranh).

```bash
bun install --frozen-lockfile
bun run test
bun run lint
bun run build
```

## Tài liệu liên quan

- `supabase/DENHUB_V7_1_FINAL_SETUP.sql` — File SQL cộng thêm duy nhất cần chạy trên Supabase hiện hữu.
- `.env.vercel.import.example` — Mẫu biến môi trường duy nhất để nhập lên Vercel.
- `TIM_OWNER_STANDARD.md`, `OWNER_SETUP_GUIDE.md`, `OWNER_ACCESS_MATRIX.md`, `ONE_ID_INTEGRATION.md`.
- `PRODUCTION_BLOCKERS.md`, `SECURITY_REPORT.md`, `SETUP_STATUS.md`, `GO_LIVE_CHECKLIST.md`, `FEATURE_MATRIX.md`, `CHANGELOG.md`.
