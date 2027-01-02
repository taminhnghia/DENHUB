# OWNER SETUP GUIDE — DENHUB V7.1.0

> Hướng dẫn **một lần** để hoàn tất cấu hình Production, chạy SQL cộng thêm duy nhất và xác lập tài khoản `SUPER_OWNER` của TIM (`taminhnghia.com@gmail.com`) mà **không reset database 68 bảng hiện hữu** và **không tạo project mới**.

## Thông tin cố định

- Repository: `https://github.com/taminhnghia/DENHUB` (nhánh `main`)
- Production URL: `https://denhub-iota.vercel.app/`
- Supabase Project hiện hữu: `https://hedpqmuqjtsowjvnagth.supabase.co`
- Master Owner Email: `taminhnghia.com@gmail.com`

## Bước 1: Đồng bộ code & CI (MIT / TIM)

1. Đẩy các bản vá closure V7.1.0 (`api/health.ts`, `supabase/DENHUB_V7_1_FINAL_SETUP.sql`, `src/services/supabaseAuth.ts`, `src/pages/workspace/OwnerControlCenterPage.tsx`, `package.json`, `.github/workflows/ci.yml`, `tests/denhub.test.ts` và tài liệu) lên `main`.
2. Repository chuẩn hóa duy nhất **`bun@1.4.5` + `bun.lock`** (không tạo `package-lock.json`).
3. GitHub Actions workflow `.github/workflows/ci.yml` tự động chạy:
   - `bun install --frozen-lockfile`
   - `bun run test`
   - `bun run lint`
   - `bun run build`
4. Vercel tự redeploy `https://denhub-iota.vercel.app/`.

## Bước 2: Chạy file SQL cộng thêm duy nhất (`DENHUB_V7_1_FINAL_SETUP.sql`)

Trong Supabase SQL Editor của dự án `hedpqmuqjtsowjvnagth`:

1. **KHÔNG** chạy lại `supabase/DENHUB_PRODUCTION_SETUP.sql` và **KHÔNG** reset DB.
2. Dán và chạy duy nhất file **`supabase/DENHUB_V7_1_FINAL_SETUP.sql`** (đã hợp nhất `007`, `008` và bảng `public.geo_directory_entries`, gồm **10 bảng / 17 policy RLS**, có kiểm tra `AAL2` MFA trong `claim_tim_super_owner()` và `is_super_owner_mfa()`, zero `DROP TABLE`, zero dữ liệu giả).
3. Kiểm tra bảng kết quả cuối SQL xác nhận **`rls_enabled = true`** cho cả **10 bảng**.

## Bước 3: Biến môi trường còn thiếu trên Vercel

Mở `.env.vercel.import.example` — live `GET /api/health` đã xác nhận `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` **đã có** (`auth: CONFIGURED`), **không cần nhập lại**. Chỉ cần nhập **Encrypted** trên **Vercel → Settings → Environment Variables**:

- `DATABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- (Tùy chọn sau này: `SMTP_*`, `PUSH_VAPID_*`, `GEMINI_API_KEY`, `PAYOS_*`)

Giữ nguyên khóa an toàn mặc định:
- `PAYOS_LIVE_ENABLED=false` (webhook `/api/webhooks/payos` trả HTTP `503`)
- `PATIENT_INTAKE_LOCKED=true` (`patient_intake_gate.allow_real_patient_intake = FALSE`)

## Bước 4: Kích hoạt `SUPER_OWNER` (Email đã xác minh + UUID + TOTP MFA `AAL2`)

1. Đăng nhập tại `/onboarding` bằng tài khoản `taminhnghia.com@gmail.com` đã xác minh email (`email_confirmed_at IS NOT NULL`).
2. Bật và xác minh mã **TOTP MFA** (6 chữ số) để nâng phiên lên **`AAL2`**.
3. Mở **`/admin/owner`** — kiểm tra cả 3 đèn báo xanh (`Email: VERIFIED`, `UUID`, `TOTP MFA: AAL2 VERIFIED`) rồi bấm **`Liên kết SUPER_OWNER`**.
4. Máy chủ PostgreSQL gọi RPC `claim_tim_super_owner()` sẽ ghi nhận `verification_status = 'verified_active'` gắn với UUID bất biến của TIM và ghi log kiểm toán vào `owner_audit_logs`.

> Trước khi mở form gửi `owner_recovery_requests` công khai ở Production, nên gắn rate-limit / CAPTCHA tại edge (Vercel/Cloudflare).

## Bước 5: Dữ liệu nha khoa thật & Kiểm tra cuối

1. Nạp danh bạ cơ sở nha khoa Việt Nam thật có nguồn xác minh và tọa độ chuẩn vào `public.geo_directory_entries` (hoặc `public.branches`).
2. Xác nhận `GET https://denhub-iota.vercel.app/api/health` trả `"version": "DENHUB V7.1.0 + TIM Owner V1.0"`.
3. Kiểm tra `/map` trên **Chrome Desktop và Mobile** thực tế (bản đồ nền độc lập, chuyển đổi MapLibre ↔ Leaflet, Console/Network, tile requests, PWA cache `denhub-v7.1`, xoay màn hình và bottom sheet).
4. Xác nhận quyền sở hữu trực tiếp trên GitHub, Vercel, Supabase và DNS (ứng dụng không tự chuyển quyền sở hữu dịch vụ ngoài).
