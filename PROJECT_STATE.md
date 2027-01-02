# PROJECT_STATE.md — DENHUB V7.0

**Cập nhật:** V7.0 + TIM Master Owner Standard V1.0

## 1. Snapshot hiện tại (đã xác minh trong workspace cục bộ)
- **Kiến trúc:** 4 hub thống nhất (**DENHUB Life**, **DENHUB Clinic**, **DENHUB Trade**, **DENHUB Control**) + 12 phân hệ nghiệp vụ + One ID contract.
- **PWA & Theme:** `vite-plugin-pwa`, icon PNG (`192`, `512`, `maskable`, `apple-touch-icon`), nút cài đặt PWA, banner offline (không fallback Demo), chế độ **Sáng/Tối** (`useTheme` + toggle trên `TopNav` và `WorkspaceShell`).
- **Bản đồ:** MapLibre GL + OpenFreeMap mặc định, Leaflet/OSM dự phòng, 14 lớp dữ liệu, lọc bán kính/giờ/chuyên khoa/giá, kiểm tra trùng lặp và hàng chờ xác minh tọa độ (`GeoAdminPage`).
- **Serverless APIs (`/api/*`):**
  - `/api/health.ts` — 5 trạng thái thực tế (`NOT_CONFIGURED`, `CONFIGURED`, `CONNECTED`, `ERROR`, `MANUAL_ACTION_REQUIRED`), không trả secret.
  - `/api/webhooks/payos.ts` — HMAC-SHA256 `timingSafeEqual`, khóa mặc định HTTP `503`.
  - `/api/ai/assistant.ts` — Gemini tùy chọn (`@google/genai` Interactions API, `gemini-helium`, `store: false`), chặn chẩn đoán/kê đơn & lọc PII, trả `NOT_CONFIGURED` an toàn khi chưa có `GEMINI_API_KEY`.
- **Database SQL:**
  - `supabase/DENHUB_PRODUCTION_SETUP.sql` (68 bảng baseline, giữ nguyên, không chạy lại).
  - `supabase/migrations/007_denhub_v7_cms_promotions_one_id.sql` (5 bảng mới, RLS, `patient_intake_gate = FALSE`).
  - `supabase/migrations/008_tim_master_owner_v1.sql` (8-tier RBAC, `system_owners` ở trạng thái `pending_verification`, `owner_audit_logs`, `owner_recovery_requests`, trigger bảo vệ).
- **UI quản trị mới/nâng cấp:** `/admin/owner`, `/workspace/cms`, `/admin/system/setup` (System Health Center tích hợp `/api/health`), `/workspace/ai` (kết nối tùy chọn `/api/ai/assistant`).
- **Đa ngôn ngữ:** VI/EN hoàn chỉnh; ZH-CN/JA/KO/ES một phần; `th` đã khai báo lộ trình (`LOCALE_ROADMAP`).

## 2. Trạng thái đồng bộ & dịch vụ thật
- **GitHub (`taminhnghia/DENHUB`):** `MANUAL_ACTION_REQUIRED` — workspace AIS không chứa `.git`, **không** thể tự pull/inspect PR #1 (`dfb2f8e1`) hoặc commit/push trực tiếp.
- **Vercel (`denhub-iota.vercel.app`):** `MANUAL_ACTION_REQUIRED` — chưa chạy deploy live từ sandbox này.
- **Supabase (`hedpqmuqjtsowjvnagth.supabase.co`):** `MANUAL_ACTION_REQUIRED` — chưa chạy live migration `007`/`008` hay kiểm chứng RLS trực tiếp từ sandbox này.
- **TIM `SUPER_OWNER`:** `PENDING_VERIFICATION`.
- **PayOS / Patient Intake:** Cả hai đang khóa an toàn.
