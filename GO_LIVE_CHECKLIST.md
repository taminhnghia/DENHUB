# GO-LIVE CHECKLIST — DENHUB V7.0

> Checklist bắt buộc trước khi mở vận hành thương mại với dữ liệu bệnh nhân thật.

## A. Cơ sở dữ liệu (Supabase `hedpqmuqjtsowjvnagth`)
- [ ] Xác nhận 68 bảng baseline đã tồn tại (KHÔNG chạy lại `DENHUB_PRODUCTION_SETUP.sql`, KHÔNG reset DB).
- [ ] Chạy `supabase/migrations/007_denhub_v7_cms_promotions_one_id.sql` và kiểm tra 5 bảng mới có `rls_enabled = true`.
- [ ] Chạy `supabase/migrations/008_tim_master_owner_v1.sql` và kiểm tra 4 bảng mới có `rls_enabled = true`.
- [ ] Kiểm tra 6 bucket Storage y tế private và 3 bucket public hoạt động đúng policy (không có policy wildcard).

## B. Danh tính & TIM Master Owner (`SUPER_OWNER`)
- [ ] Đăng nhập/xác nhận tài khoản `taminhnghia.com@gmail.com` đã có `email_confirmed_at IS NOT NULL`.
- [ ] Bật TOTP MFA trên `/onboarding`.
- [ ] Gọi RPC `claim_tim_super_owner()` khi đã đăng nhập đúng tài khoản xác minh.
- [ ] Kiểm tra `/admin/owner` hiển thị `verified_active` và thử xác nhận không thể xóa/hạ quyền bởi tài khoản `ADMIN` thường.
- [ ] Cấu hình SMTP/Resend miễn phí để gửi email xác minh & reset mật khẩu thật.

## C. Biến môi trường & Deploy (GitHub / Vercel)
- [ ] Đồng bộ mã nguồn lên `https://github.com/taminhnghia/DENHUB`.
- [ ] Nhập biến môi trường vào Vercel theo mẫu `.env.vercel.import.example` (chế độ Encrypted).
- [ ] Triển khai và kiểm tra live tại `https://denhub-iota.vercel.app/` (kiểm tra PWA install, offline notice, headers HSTS/Permissions-Policy, `/api/webhooks/payos` trả HTTP `503` khi đang khóa).
- [ ] Xác nhận quyền sở hữu trực tiếp trên GitHub, Vercel, Supabase, Domain/DNS.

## D. Thanh toán & Tiếp nhận bệnh nhân thật
- [ ] Chỉ đặt `PAYOS_LIVE_ENABLED=true` sau khi nhập khóa PayOS thật và test thành công chữ ký HMAC webhook.
- [ ] Thêm rate-limit / CAPTCHA edge trước khi mở form tạo `owner_recovery_requests` công khai.
- [ ] Chỉ mở `patient_intake_gate.allow_real_patient_intake = TRUE` sau khi hoàn tất audit bảo mật độc lập và phê duyệt pháp lý bảo vệ dữ liệu y tế/cá nhân.

## E. Hướng dẫn Rollback an toàn
1. **Rollback ứng dụng (Vercel):** Vào **Vercel → Deployments → bản ổn định trước đó (ví dụ commit `dfb2f8e1` hoặc deployment xanh gần nhất) → Promote to Production**. Không mất dữ liệu database.
2. **Tắt nhanh tính năng nhạy cảm (không cần redeploy code):** Đặt `PAYOS_LIVE_ENABLED=false` và `PATIENT_INTAKE_LOCKED=true` trong Vercel Env (hoặc cập nhật `public.patient_intake_gate.allow_real_patient_intake = FALSE` trong Supabase), sau đó redeploy.
3. **Database:** Migration `007` và `008` hoàn toàn **cộng thêm (additive)** và tương thích ngược; **không** chạy `DROP TABLE` hay reset DB trên Production nếu sự cố chỉ nằm ở tầng UI/API.
