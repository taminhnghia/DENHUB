# SECURITY REPORT — DENHUB V7.0 + TIM MASTER OWNER V1.0

**Cập nhật:** V7.0 / TIM Master Owner Standard V1.0

## 1. Kiểm soát bảo mật đã triển khai trong mã nguồn

| Hạng mục | Trạng thái | Chi tiết thực thi |
|---|---|---|
| Baseline SQL & RLS | `READY_IN_CODE` | `supabase/DENHUB_PRODUCTION_SETUP.sql` (68 bảng `public`, 118 policy RLS, không wildcard `auth.role() = 'authenticated'`, single `BEGIN;...COMMIT;`) |
| Migration bổ sung V7.0 | `READY_IN_CODE` (chưa chạy live) | `007_denhub_v7_cms_promotions_one_id.sql` (5 bảng mới, RLS đầy đủ, `patient_intake_gate.allow_real_patient_intake = FALSE`) |
| Migration bổ sung TIM Owner | `READY_IN_CODE` (chưa chạy live) | `008_tim_master_owner_v1.sql` (`tim_role_hierarchy`, `system_owners` ở trạng thái `pending_verification`, `owner_audit_logs` chỉ ghi thêm, `owner_recovery_requests`, trigger chống xóa/hạ quyền) |
| Xác thực & MFA | `READY_IN_CODE` | Supabase Auth + TOTP MFA enroll/verify/list/unenroll + session refresh (`src/services/supabaseAuth.ts`); token chỉ lưu trong bộ nhớ (in-memory), không lưu `localStorage`/`sessionStorage` |
| Fail-closed Production | `READY_IN_CODE` | Không tự động fallback về Demo khi mất mạng/thiếu cấu hình; `BookingPage` khóa tiếp nhận bệnh nhân thật khi `patient_intake_gate` chưa mở |
| Webhook thanh toán PayOS | `LOCKED_BY_DEFAULT` | `api/webhooks/payos.ts` trả HTTP `503` khi `PAYOS_LIVE_ENABLED !== 'true'` hoặc thiếu `PAYOS_CHECKSUM_KEY`; xác minh HMAC-SHA256 bằng `crypto.timingSafeEqual` |
| Phân quyền đăng ký | `READY_IN_CODE` | `validateRegistrationRole()` chặn tuyệt đối tự đăng ký `super_owner`, `super_admin`, `platform_admin`, `admin` |
| Khóa dữ liệu riêng tư Storage | `READY_IN_CODE` | 6 bucket private (chặn đường dẫn traversal, kiểm MIME/dung lượng, yêu cầu UUID org/patient), 3 bucket public cấm dữ liệu bệnh nhân |
| Bảo vệ thông báo & email | `READY_IN_CODE` | Lọc ICD-10 và từ khóa lâm sàng nhạy cảm khỏi email/push notification |
| HTTP Security Headers | `READY_IN_CODE` | `vercel.json` cấu hình HSTS, `Permissions-Policy`, tách `/api/*` khỏi SPA rewrite |

## 2. Rủi ro còn tồn tại / Cần hoàn tất trước Go-Live thật

1. **Chưa chạy migration 007 & 008 trên Supabase thật** (`hedpqmuqjtsowjvnagth.supabase.co`).
2. **Tài khoản `SUPER_OWNER` của TIM (`taminhnghia.com@gmail.com`) đang ở trạng thái `PENDING_VERIFICATION`** cho tới khi xác minh email và gọi RPC `claim_tim_super_owner()`.
3. **Chưa có SMTP/Resend thật** cho email xác minh và reset mật khẩu.
4. **Chưa cấu hình & kiểm thử PayOS webhook live** (vẫn đang khóa HTTP `503`).
5. **Chưa gắn rate-limit / CAPTCHA edge** cho việc tạo bản ghi `owner_recovery_requests` công khai.
6. **Cổng tiếp nhận bệnh nhân thật (`patient_intake_gate`) đang khóa `FALSE`** — chỉ mở sau kiểm thử xâm nhập độc lập và rà soát pháp lý bảo vệ dữ liệu cá nhân/y tế.
7. **Không thể thay thế kiểm thử live trên hạ tầng thật** trong môi trường sandbox hiện tại (không có `.git`, không deploy Vercel live).
