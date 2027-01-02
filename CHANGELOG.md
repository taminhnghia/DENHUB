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
- **Tài liệu mới**: `TIM_OWNER_STANDARD.md`, `OWNER_SETUP_GUIDE.md`, `OWNER_ACCESS_MATRIX.md`, `ONE_ID_INTEGRATION.md`, `AGENTS.md`, `PROJECT_STATE.md`, `AI_HANDOVER.md`, `TASK_QUEUE.md`, `.env.vercel.import.example`.
- **System Health Center & API**: `api/health.ts` (5 trạng thái xác minh thực tế, không lộ secret) tích hợp trực tiếp trong `SystemSetupPage.tsx`.
- **Trợ lý AI tùy chọn**: `api/ai/assistant.ts` (server-side `@google/genai` Interactions API, `gemini-helium`, `store: false`, chặn chẩn đoán/kê đơn & lọc PII, trả `NOT_CONFIGURED` an toàn khi chưa có key).
- **Chế độ Sáng / Tối**: `src/hooks/useTheme.ts`, `@custom-variant dark` trong `src/index.css`, nút bật/tắt trên `TopNav.tsx` và `WorkspaceShell.tsx`.

### Nâng cấp
- `src/services/supabaseAuth.ts`: bổ sung refresh session và đầy đủ hàm TOTP MFA (`list`, `enroll`, `verify`, `unenroll`), giữ token strictly in-memory.
- `src/services/productionContracts.ts`: chặn thêm `super_owner` khỏi tự đăng ký.
- `src/pages/public/OnboardingPage.tsx`: bổ sung giao diện TOTP MFA & làm mới phiên.
- `src/pages/public/BookingPage.tsx`: kiểm tra `patient_intake_gate`, hiển thị banner khóa và vô hiệu hóa gửi đơn ở Production khi còn khóa.
- `src/pages/workspace/EnterpriseModulesPage.tsx`: nâng cấp `AiAssistantPage` gọi tùy chọn `/api/ai/assistant` với fallback cục bộ rõ ràng.
- `src/i18n/translations.ts`: bổ sung `LOCALE_ROADMAP` ghi nhận lộ trình mở rộng `th` (Thai) bên cạnh VI/EN/ZH/JA/KO/ES.
- `src/pages/public/HomePage.tsx` & `ClinicsPage.tsx`: lọc theo mức giá, đánh giá, mở 24h và tối ưu hiển thị song ngữ VI/EN.
- `vercel.json`: bổ sung HSTS, `Permissions-Policy`, tách route `/api/*` khỏi SPA rewrite.
- `GO_LIVE_CHECKLIST.md`: bổ sung quy trình Rollback an toàn.
- Bảo toàn nguyên vẹn `supabase/DENHUB_PRODUCTION_SETUP.sql` (68 bảng baseline).
