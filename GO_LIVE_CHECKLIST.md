# GO-LIVE CHECKLIST — DENHUB V7.1

> Checklist bắt buộc trước khi mở vận hành thương mại với dữ liệu bệnh nhân thật.

## A. Cơ sở dữ liệu (Supabase `hedpqmuqjtsowjvnagth`)
- [ ] Xác nhận 68 bảng baseline đã tồn tại (**KHÔNG** chạy lại `DENHUB_PRODUCTION_SETUP.sql`, **KHÔNG** reset DB).
- [ ] Chạy file SQL cộng thêm duy nhất `supabase/DENHUB_V7_1_FINAL_SETUP.sql` (đã hợp nhất `007`, `008` và `public.geo_directory_entries`).
- [ ] Xác nhận toàn bộ 10 bảng cộng thêm có `rls_enabled = true` và `patient_intake_gate.allow_real_patient_intake = FALSE`.
- [ ] Kiểm tra 6 bucket Storage y tế private và 3 bucket public trả đúng policy (403 cho anon/cross-org).

## B. Danh tính & TIM Master Owner (`SUPER_OWNER`)
- [ ] Đăng nhập/xác nhận tài khoản `taminhnghia.com@gmail.com` đã có `email_confirmed_at IS NOT NULL`.
- [ ] Bật TOTP MFA trên `/onboarding`.
- [ ] Gọi RPC `claim_tim_super_owner()` khi đã đăng nhập đúng tài khoản xác minh.
- [ ] Kiểm tra `/admin/owner` hiển thị `verified_active` và xác nhận `ADMIN` thường không thể xóa/hạ quyền.
- [ ] Cấu hình SMTP/Resend cho email xác minh & đặt lại mật khẩu thật.

## C. Bản đồ & PWA V7.1
- [ ] Nạp dữ liệu cơ sở nha khoa thật có nguồn xác minh vào `public.geo_directory_entries` (hoặc `public.branches`).
- [ ] Kiểm thử live `/map` trên Desktop & Mobile (xoay màn hình, thu gọn bottom sheet, chuyển MapLibre ↔ Leaflet, zoom re-clustering, nút chia sẻ, đổi ngày theo `Asia/Ho_Chi_Minh`).
- [ ] Xác nhận Service Worker mới (`denhub-v7.1`) xóa cache cũ, không cache `/api/*` hay `*.supabase.co`, và hiển thị `PWAUpdatePrompt` khi có bản mới.

## D. Biến môi trường & Deploy (GitHub / Vercel)
- [ ] Đồng bộ mã nguồn lên `https://github.com/taminhnghia/DENHUB` (đối chiếu PR #1 / `dfb2f8e1`).
- [ ] Nhập biến môi trường vào Vercel theo `.env.vercel.import.example` (chế độ Encrypted).
- [ ] Triển khai và kiểm tra live tại `https://denhub-iota.vercel.app/` (`GET /api/health`, `GET /api/webhooks/payos` trả HTTP `503` khi khóa).
- [ ] Xác nhận quyền sở hữu trực tiếp trên GitHub, Vercel, Supabase, Domain/DNS.

## E. Thanh toán & Tiếp nhận bệnh nhân thật
- [ ] Chỉ đặt `PAYOS_LIVE_ENABLED=true` sau khi nhập khóa PayOS thật và test chữ ký HMAC webhook.
- [ ] Thêm rate-limit / CAPTCHA edge trước khi mở form tạo `owner_recovery_requests` công khai.
- [ ] Chỉ mở `patient_intake_gate.allow_real_patient_intake = TRUE` sau kiểm thử bảo mật độc lập & phê duyệt pháp lý.

## F. Hướng dẫn Rollback an toàn
1. **Rollback ứng dụng (Vercel):** Vào **Vercel → Deployments → bản ổn định trước đó → Promote to Production**. Không mất dữ liệu database.
2. **Tắt nhanh tính năng nhạy cảm:** Đặt `PAYOS_LIVE_ENABLED=false` và giữ `patient_intake_gate.allow_real_patient_intake = FALSE`.
3. **Database:** `DENHUB_V7_1_FINAL_SETUP.sql` hoàn toàn **cộng thêm (additive)** và idempotent; **không** chạy `DROP TABLE` hay reset DB trên Production.
