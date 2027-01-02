# FEATURE MATRIX — DENHUB V7.1

| Hub | Phân hệ / Tính năng | Route / Module | Trạng thái |
|---|---|---|---|
| **DENHUB Life** | Trang chủ tìm kiếm 1 màn hình (vị trí, chuyên khoa, giá, rating, 24h) | `/` (`HomePage`) | `READY` |
| **DENHUB Life** | Danh sách phòng khám & lọc URL params | `/clinics` (`ClinicsPage`) | `READY` |
| **DENHUB Life** | Đặt lịch chống trùng (ngày `Asia/Ho_Chi_Minh`) + khóa bệnh nhân thật ở Production | `/booking` (`BookingPage`) | `READY` |
| **DENHUB Life** | Patient 360 & hồ sơ gia đình | `/account` | `READY` |
| **DENHUB Life** | Smart Map V7.1 (MapLibre + Leaflet fallback, Error Boundary, Nestra UX, real geo loader, VI/EN sạch) | `/map` (`SmartMapPage`, `MapLibreCanvas`, `LeafletFallbackCanvas`, `MapErrorBoundary`) | `DONE_IN_CODE` (live DB rows pending) |
| **DENHUB Clinic** | Clinic Ops, Doctor EHR, Multi-branch | `/workspace/clinic`, `/workspace/clinical-command`, `/workspace/chain` | `READY` |
| **DENHUB Clinic** | Communications + Web Push opt-in (lọc PII) | `/workspace/communications` | `READY` |
| **DENHUB Clinic** | CMS bài viết, banner, FAQ, khuyến mãi | `/workspace/cms` (`CmsAdminPage`) | `READY_IN_CODE` (fail-closed ở Production) |
| **DENHUB Clinic** | Trợ lý AI tùy chọn (`/api/ai/assistant`, lọc PII, chặn chẩn đoán/kê đơn) | `/workspace/ai` (`AiAssistantPage`) | `READY_IN_CODE` (`NOT_CONFIGURED` nếu chưa có key) |
| **DENHUB Trade** | Supply Marketplace, Lab Orders (mã `BN-*`), Academy, Finance & Growth | `/marketplace`, `/workspace/lab`, `/academy`, `/workspace/finance` | `READY` |
| **DENHUB Trade** | Webhook PayOS (server-side HMAC, khóa mặc định HTTP 503) | `/api/webhooks/payos.ts` | `LOCKED_READY` |
| **DENHUB Control** | Workspace Launcher 4 Hub & Sidebar thống nhất | `WorkspaceLauncher`, `WorkspaceShell` | `READY` |
| **DENHUB Control** | Auth, Onboarding, TOTP MFA, Session Refresh | `/onboarding` (`OnboardingPage`) | `READY_IN_CODE` |
| **DENHUB Control** | System Health Center (5 trạng thái thực tế) | `/admin/system/setup`, `/api/health.ts` | `READY_IN_CODE` |
| **DENHUB Control** | Owner Control Center (TIM Master Owner V1.0) | `/admin/owner` (`OwnerControlCenterPage`) | `READY_IN_CODE` (`pending_verification` trên live DB) |
| **Platform** | PWA V7.1 (`denhub-v7.1`, cleanup cache cũ, `NetworkOnly` API/Supabase, `PWAUpdatePrompt`, bounded `ChunkLoadError` recovery) | `vite.config.ts`, `PWAUpdatePrompt`, `src/main.tsx` | `READY_IN_CODE` |
| **Platform** | One ID contract & `external_identity_links` | `src/config/ecosystemHubs.ts`, `DENHUB_V7_1_FINAL_SETUP.sql` | `READY_IN_CODE` |
