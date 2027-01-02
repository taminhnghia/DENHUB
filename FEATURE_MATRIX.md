# FEATURE MATRIX — DENHUB V7.0

| Hub | Phân hệ / Tính năng | Route / Module | Trạng thái |
|---|---|---|---|
| **DENHUB Life** | Trang chủ tìm kiếm 1 màn hình (vị trí, chuyên khoa, giá, rating, 24h) | `/` (`HomePage`) | `READY` |
| **DENHUB Life** | Danh sách phòng khám & lọc URL params | `/clinics` (`ClinicsPage`) | `READY` |
| **DENHUB Life** | Đặt lịch chống trùng bác sĩ/ghế + khóa bệnh nhân thật ở Production | `/booking` (`BookingPage`) | `READY` |
| **DENHUB Life** | Patient 360 & hồ sơ gia đình | `/account` | `READY` |
| **DENHUB Life** | GEO 360 & Connect | `/geo`, `/connect` | `READY` |
| **DENHUB Clinic** | Clinic Ops, Doctor EHR, Multi-branch | `/workspace/clinic`, `/workspace/doctor`, `/workspace/chain` | `READY` |
| **DENHUB Clinic** | Communications + Web Push opt-in (lọc PII) | `/workspace/communications` | `READY` |
| **DENHUB Clinic** | CMS bài viết, banner, FAQ, khuyến mãi | `/workspace/cms` (`CmsAdminPage`) | `READY_IN_CODE` (fail-closed ở Production) |
| **DENHUB Trade** | Supply Marketplace, Lab Orders (mã `BN-*`), Academy, Finance & Growth | `/workspace/marketplace`, `/workspace/lab`, `/workspace/academy`, `/workspace/finance` | `READY` |
| **DENHUB Trade** | Webhook PayOS (server-side HMAC, khóa mặc định HTTP 503) | `/api/webhooks/payos.ts` | `LOCKED_READY` |
| **DENHUB Control** | Workspace Launcher 4 Hub & Sidebar thống nhất | `WorkspaceLauncher`, `WorkspaceShell` | `READY` |
| **DENHUB Control** | Auth, Onboarding, TOTP MFA, Session Refresh | `/onboarding` (`OnboardingPage`) | `READY_IN_CODE` |
| **DENHUB Control** | Owner Control Center (TIM Master Owner V1.0) | `/admin/owner` (`OwnerControlCenterPage`) | `READY_IN_CODE` (`pending_verification` trên live DB) |
| **Platform** | PWA (manifest, PNG icons any/maskable, install prompt, offline banner) | `vite.config.ts`, `usePWAInstall`, `OfflineIndicator` | `READY` |
| **Platform** | One ID contract & `external_identity_links` | `src/config/ecosystemHubs.ts`, migration `007` | `READY_IN_CODE` |
