# SETUP STATUS — DENHUB V7.1 & TIM MASTER OWNER V1.0

| Hạng mục | Trạng thái | Ghi chú thực tế |
|---|---|---|
| Mã nguồn V7.1 (Khôi phục bản đồ, Real Geo Loader, Nestra UX, VI/EN sạch, PWA cache recovery) | `DONE_IN_CODE` | Phiên bản `package.json`: `7.1.0` |
| Chuẩn TIM Master Owner V1.0 (`/admin/owner`, 8-tier RBAC, migration `008`) | `DONE_IN_CODE` | `SUPER_OWNER` mặc định `pending_verification` |
| SQL Baseline 68 bảng (`DENHUB_PRODUCTION_SETUP.sql`) | `PRESERVED` | Giữ nguyên, **không** chạy lại hoặc reset DB |
| SQL cộng thêm V7.1 (`supabase/DENHUB_V7_1_FINAL_SETUP.sql`) | `READY_PENDING_LIVE_RUN` | Gộp idempotent `007`, `008` và `geo_directory_entries` (chưa chạy live) |
| GitHub repository `taminhnghia/DENHUB` | `EXISTS_EXTERNALLY / NO_LOCAL_GIT` | Repo tồn tại trên GitHub; sandbox AIS không có `.git` nên không thể pull PR #1 (`dfb2f8e1`) hoặc push |
| Lockfile (`package-lock.json` vs `bun.lock`) | `BUN_LOCK_ONLY` | Chưa có `package-lock.json`; `npm ci` (`BUILD01`) chưa áp dụng được |
| Deploy live lên `denhub-iota.vercel.app` | `NOT_RUN_IN_SANDBOX` | Cần đồng bộ GitHub và chạy deploy trên Vercel |
| Chụp ảnh trình duyệt Desktop/Mobile live | `NOT_RUN_IN_SANDBOX` | Sandbox không có công cụ chụp trình duyệt Production |
| Liên kết `SUPER_OWNER` (`taminhnghia.com@gmail.com`) | `PENDING_VERIFICATION` | Cần email confirmed + MFA + gọi RPC `claim_tim_super_owner()` |
| Số lượng cơ sở nha khoa thật trên Supabase | `UNKNOWN_PENDING_LIVE_QUERY` | Chưa thể truy vấn live Supabase từ sandbox |
| PayOS Live Webhook (`/api/webhooks/payos.ts`) | `LOCKED (HTTP 503)` | Giữ khóa đến khi cấu hình & xác minh HMAC live |
| Tiếp nhận bệnh nhân thật (`patient_intake_gate`) | `LOCKED (FALSE)` | Giữ khóa đến khi hoàn tất audit bảo mật & pháp lý |
| Neon / Firebase | `NOT_USED` | Hệ thống dùng Supabase PostgreSQL, Auth & Storage |
