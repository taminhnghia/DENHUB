# TASK_QUEUE.md — DENHUB V7.0

## Hoàn thành trong mã nguồn (AIS)
- [x] Tổ chức 4 hub thống nhất (`DENHUB Life`, `Clinic`, `Trade`, `Control`) & hợp đồng One ID
- [x] PWA đầy đủ (`vite-plugin-pwa`, icon PNG thật, install prompt, banner offline không fallback Demo)
- [x] Chế độ **Sáng / Tối** (`useTheme` + toggle trên `TopNav` và `WorkspaceShell`)
- [x] `TIM Master Owner Standard V1.0` (`008_tim_master_owner_v1.sql`, `timOwner.ts`, `/admin/owner`)
- [x] Serverless `/api/health.ts` (5 trạng thái thật, không lộ secret) & nâng cấp System Health Center
- [x] Serverless `/api/ai/assistant.ts` (Gemini tùy chọn, `store: false`, chặn chẩn đoán/kê đơn & lọc PII)
- [x] Serverless `/api/webhooks/payos.ts` (HMAC `timingSafeEqual`, khóa mặc định HTTP 503)
- [x] Khóa tiếp nhận bệnh nhân thật ở Production (`BookingPage` + `patient_intake_gate = FALSE`)
- [x] Mẫu biến môi trường duy nhất `.env.vercel.import.example`
- [x] Tài liệu phối hợp MIT–KEI–AIS (`AGENTS.md`, `PROJECT_STATE.md`, `AI_HANDOVER.md`, `TASK_QUEUE.md`)

## Tồn đọng cần GitHub / Vercel / Supabase live hoặc TIM thực hiện
- [ ] **Git Sync:** Đối chiếu/merge có kiểm soát với `origin/main` (PR #1, commit `dfb2f8e1`) và commit lên GitHub
- [ ] **Supabase Migration:** Chạy bổ sung `007` và `008` trên `hedpqmuqjtsowjvnagth.supabase.co` (không reset DB, không chạy lại 68 bảng)
- [ ] **Owner Claim:** Xác minh email + bật TOTP MFA cho `taminhnghia.com@gmail.com` rồi gọi RPC `claim_tim_super_owner()`
- [ ] **Vercel Env & Deploy:** Import `.env.vercel.import.example` (điền secret Encrypted), deploy `denhub-iota.vercel.app`, kiểm tra `/api/health`
- [ ] **External Ownership Check:** Xác nhận quyền chủ sở hữu trực tiếp trên GitHub, Vercel, Supabase, Domain/DNS
- [ ] **Edge Protection:** Thêm rate-limit / CAPTCHA cho endpoint tạo `owner_recovery_requests` công khai
- [ ] **Email & Push Live:** Nhập cấu hình SMTP/Resend và cặp VAPID keys khi sẵn sàng
- [ ] **PayOS Live Gate:** Chỉ bật `PAYOS_LIVE_ENABLED=true` sau khi test thành công chữ ký HMAC thật
- [ ] **Clinical Intake Gate:** Chỉ mở `patient_intake_gate.allow_real_patient_intake = TRUE` sau kiểm thử bảo mật độc lập & phê duyệt pháp lý
- [ ] **Multilingual Expansion:** Hoàn thiện bản dịch đầy đủ `zh-CN`, `ja`, `ko`, `es` và bổ sung gói `th`
