# CHANGELOG — DENHUB

## V7.0 + TIM Master Owner Standard V1.0

### Thêm mới
- **4 Hub thống nhất & One ID**: `src/config/ecosystemHubs.ts`, tổ chức lại `WorkspaceLauncher` và `WorkspaceShell` theo `DENHUB Life`, `DENHUB Clinic`, `DENHUB Trade`, `DENHUB Control`.
- **PWA**: cài `vite-plugin-pwa`, tạo icon PNG thật (`pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`), thêm `usePWAInstall`, `PWAInstallButton`, `OfflineIndicator`.
- **TIM Master Owner Standard V1.0**:
  - Migration bổ sung `supabase/migrations/008_tim_master_owner_v1.sql` (chuẩn 8 cấp quyền, `system_owners` ở trạng thái `pending_verification`, `owner_audit_logs`, `owner_recovery_requests`, RPC `claim_tim_super_owner()`, trigger chống xóa/hạ quyền).
  - Dịch vụ `src/services/timOwner.ts` và trang `/admin/owner` (`OwnerControlCenterPage.tsx`).
- **Tính năng Production V7.0**:
  - Migration bổ sung `supabase/migrations/007_denhub_v7_cms_promotions_one_id.sql` (`cms_contents`, `promotions`, `push_subscriptions`, `external_identity_links`, `patient_intake_gate`).
  - `src/services/supabaseDataClient.ts` (fail-closed, không tự fallback Demo).
  - `src/services/pushNotifications.ts` & nút bật thông báo trình duyệt lọc PII tại `CommunicationsPage.tsx`.
  - `src/pages/workspace/CmsAdminPage.tsx` (`/workspace/cms`).
  - `api/webhooks/payos.ts` (Vercel serverless function, HMAC-SHA256 timing-safe, khóa mặc định HTTP `503`).
- **Tài liệu mới**: `TIM_OWNER_STANDARD.md`, `OWNER_SETUP_GUIDE.md`, `OWNER_ACCESS_MATRIX.md`, `ONE_ID_INTEGRATION.md`, `.env.vercel.import.example`.

### Nâng cấp
- `src/services/supabaseAuth.ts`: bổ sung refresh session và đầy đủ hàm TOTP MFA (`list`, `enroll`, `verify`, `unenroll`), giữ token strictly in-memory.
- `src/services/productionContracts.ts`: chặn thêm `super_owner` khỏi tự đăng ký.
- `src/pages/public/OnboardingPage.tsx`: bổ sung giao diện TOTP MFA & làm mới phiên.
- `src/pages/public/BookingPage.tsx`: kiểm tra `patient_intake_gate`, hiển thị banner khóa và vô hiệu hóa gửi đơn ở Production khi còn khóa.
- `src/pages/public/HomePage.tsx` & `ClinicsPage.tsx`: lọc theo mức giá, đánh giá, mở 24h và tối ưu hiển thị song ngữ VI/EN.
- `vercel.json`: bổ sung HSTS, `Permissions-Policy`, tách route `/api/*` khỏi SPA rewrite.
- Bảo toàn nguyên vẹn `supabase/DENHUB_PRODUCTION_SETUP.sql` (68 bảng baseline).
