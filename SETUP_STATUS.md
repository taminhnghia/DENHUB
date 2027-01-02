# SETUP STATUS — DENHUB V7.0 & TIM MASTER OWNER V1.0

| Hạng mục | Trạng thái | Ghi chú thực tế |
|---|---|---|
| Mã nguồn V7.0 (4 Hub, One ID, PWA, Auth/MFA, CMS, Push, PayOS locked) | `DONE_IN_CODE` | Hoàn thiện trên repository cục bộ |
| Chuẩn TIM Master Owner V1.0 (`/admin/owner`, 8-tier RBAC, migration 008) | `DONE_IN_CODE` | `SUPER_OWNER` mặc định `pending_verification` |
| SQL Baseline 68 bảng (`DENHUB_PRODUCTION_SETUP.sql`) | `PRESERVED` | Giữ nguyên, **không** chạy lại hoặc reset DB |
| Migration `007` & `008` trên Supabase thật | `PENDING_LIVE_RUN` | Chạy thủ công trên `hedpqmuqjtsowjvnagth.supabase.co` |
| Git commit / push lên `github.com/taminhnghia/DENHUB` | `NOT_RUN_IN_SANDBOX` | Thư mục hiện tại không có `.git` |
| Deploy live lên `denhub-iota.vercel.app` | `NOT_RUN_IN_SANDBOX` | Cần import/sync mã nguồn và chạy deploy trên Vercel |
| Liên kết `SUPER_OWNER` (`taminhnghia.com@gmail.com`) | `PENDING_VERIFICATION` | Cần email confirmed + MFA + gọi RPC `claim_tim_super_owner()` |
| Quyền sở hữu hạ tầng ngoài (GitHub, Vercel, Supabase, DNS, PayOS, SMTP) | `PENDING_OWNER_CONFIRMATION` | Xem bảng kiểm trong `/admin/owner` và `OWNER_SETUP_GUIDE.md` |
| PayOS Live Webhook (`/api/webhooks/payos.ts`) | `LOCKED (HTTP 503)` | Giữ khóa đến khi cấu hình & verify HMAC live |
| Tiếp nhận bệnh nhân thật (`patient_intake_gate`) | `LOCKED (FALSE)` | Giữ khóa đến khi hoàn tất audit bảo mật & pháp lý |
| Neon / Firebase | `NOT_USED` | Hệ thống dùng Supabase PostgreSQL, Auth & Storage |
