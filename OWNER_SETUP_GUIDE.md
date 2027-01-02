# OWNER SETUP GUIDE — DENHUB V7.0

> Hướng dẫn **một lần** để xác lập tài khoản `SUPER_OWNER` của TIM (`taminhnghia.com@gmail.com`) trên dự án Supabase hiện hữu mà **không reset database** và **không chạy lại SQL khởi tạo 68 bảng**.

## Thông tin mục tiêu

- Repository: `https://github.com/taminhnghia/DENHUB`
- Production URL: `https://denhub-iota.vercel.app/`
- Supabase Project hiện hữu: `https://hedpqmuqjtsowjvnagth.supabase.co`
- Master Owner Email: `taminhnghia.com@gmail.com`

## Bước 1: Kiểm tra & chạy migration bổ sung (007 & 008)

Trong Supabase SQL Editor của dự án `hedpqmuqjtsowjvnagth`:

1. **KHÔNG** chạy lại `supabase/DENHUB_PRODUCTION_SETUP.sql` nếu 68 bảng đã được khởi tạo.
2. Chạy `supabase/migrations/007_denhub_v7_cms_promotions_one_id.sql` (tạo 5 bảng V7.0 + RLS + cổng `patient_intake_gate` mặc định khóa `FALSE`).
3. Chạy `supabase/migrations/008_tim_master_owner_v1.sql` (tạo `tim_role_hierarchy`, `system_owners` ở trạng thái `pending_verification`, `owner_audit_logs`, `owner_recovery_requests`, RPC `claim_tim_super_owner()` và trigger bảo vệ).
4. Kiểm tra kết quả truy vấn cuối mỗi migration xác nhận `rls_enabled = true` trên mọi bảng mới.

## Bước 2: Xác minh tài khoản TIM & liên kết `SUPER_OWNER`

1. Đăng ký hoặc sử dụng tài khoản Supabase Auth hiện hữu với email `taminhnghia.com@gmail.com`.
2. **Bắt buộc xác minh email** (`auth.users.email_confirmed_at IS NOT NULL`).
3. Bật xác thực 2 bước **TOTP MFA** tại trang `/onboarding` (khu vực bảo mật phiên & MFA).
4. Khi đang đăng nhập đúng phiên đã xác minh, gọi RPC `claim_tim_super_owner()` từ ứng dụng hoặc bằng SQL session đã xác thực (`auth.uid()`).
5. Kiểm tra `/admin/owner` hiển thị trạng thái `VERIFIED_ACTIVE` (và trong `public.system_owners` có `user_id` khớp UUID bất biến của TIM).

> Lưu ý: Trước khi expose form tạo `owner_recovery_requests` công khai ở Production, nên thêm rate-limit / CAPTCHA tại lớp edge (Vercel / Cloudflare) để chống spam queue.

## Bước 3: Biến môi trường Vercel

1. Mở tệp `.env.vercel.import.example` (chỉ có 1 mẫu import duy nhất).
2. Điền các khóa bí mật trực tiếp trong **Vercel Dashboard → Settings → Environment Variables** dưới dạng Encrypted (không commit khóa lên GitHub).
3. Giữ `PAYOS_LIVE_ENABLED=false` cho đến khi kiểm tra xong webhook HMAC tại `/api/webhooks/payos.ts`.

## Bước 4: Xác nhận quyền sở hữu hạ tầng ngoài (thực hiện thủ công)

Ứng dụng **không tự động chuyển quyền sở hữu** các dịch vụ bên thứ ba. TIM cần tự xác nhận trực tiếp trên:
- GitHub (`taminhnghia/DENHUB`)
- Vercel (`denhub-iota.vercel.app`)
- Supabase (`hedpqmuqjtsowjvnagth`)
- Domain & DNS
- Google Cloud / AI Studio (nếu dùng Gemini API)
- PayOS (khi đăng ký merchant thật)
- SMTP / Resend (khi cấu hình gửi mail xác minh thật)
