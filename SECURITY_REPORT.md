# SECURITY REPORT — DENHUB V7.1 + TIM MASTER OWNER V1.0

**Cập nhật:** V7.1 (`package.json` `7.1.0`) / TIM Master Owner Standard V1.0

## 1. Kiểm soát bảo mật đã triển khai trong mã nguồn

| Hạng mục | Trạng thái | Chi tiết thực thi |
|---|---|---|
| Baseline SQL & RLS | `READY_IN_CODE` | `supabase/DENHUB_PRODUCTION_SETUP.sql` (68 bảng `public`, 118 policy RLS, không wildcard `auth.role() = 'authenticated'`, single `BEGIN;...COMMIT;`) |
| SQL cộng thêm V7.1 | `READY_IN_CODE` (chưa chạy live) | `supabase/DENHUB_V7_1_FINAL_SETUP.sql` hợp nhất `007`, `008` và `public.geo_directory_entries` (10 bảng bật RLS, single `BEGIN;...COMMIT;`, zero `DROP TABLE`/`TRUNCATE`/`DELETE`, `REVOKE/GRANT` trên `claim_tim_super_owner()`) |
| Bảo vệ bản đồ & XSS | `READY_IN_CODE` | `LeafletFallbackCanvas` tạo nội dung tooltip bằng `document.createElement('span')` (`textContent`), lọc mã màu hex và ép số trong `divIcon`; `MapErrorBoundary` cô lập lỗi render/WebGL |
| Dữ liệu bản đồ Fail-Closed | `READY_IN_CODE` | `loadProductionGeoEntities()` tuyệt đối không tự rơi về dữ liệu Demo ở chế độ `PRODUCTION` |
| An toàn bộ nhớ đệm PWA | `READY_IN_CODE` | `cacheId: 'denhub-v7.1'`, `cleanupOutdatedCaches: true`, `NetworkOnly` cho `/api/*` và `*.supabase.co` (không cache dữ liệu bệnh nhân/Auth/API); `NetworkFirst` cho navigation |
| Xác thực & MFA | `READY_IN_CODE` | Supabase Auth + TOTP MFA + session refresh (`src/services/supabaseAuth.ts`); token chỉ lưu trong bộ nhớ (in-memory) |
| Fail-closed Production | `READY_IN_CODE` | `BookingPage` khóa tiếp nhận bệnh nhân thật khi `patient_intake_gate` chưa mở; không tự fallback về Demo |
| Webhook thanh toán PayOS | `LOCKED_BY_DEFAULT` | `api/webhooks/payos.ts` trả HTTP `503` khi `PAYOS_LIVE_ENABLED !== 'true'` hoặc thiếu `PAYOS_CHECKSUM_KEY`; xác minh HMAC-SHA256 bằng `crypto.timingSafeEqual` |
| Trợ lý AI tùy chọn | `READY_IN_CODE` | `api/ai/assistant.ts` server-side `@google/genai` (`store: false`), chặn chẩn đoán/kê đơn và lọc PII |
| Phân quyền đăng ký | `READY_IN_CODE` | `validateRegistrationRole()` chặn tự đăng ký `super_owner`, `super_admin`, `platform_admin`, `admin` |
| Khóa dữ liệu riêng tư Storage | `READY_IN_CODE` | 6 bucket private (chặn traversal, kiểm MIME/dung lượng, yêu cầu UUID org/patient), 3 bucket public cấm dữ liệu bệnh nhân |
| HTTP Security Headers | `READY_IN_CODE` | `vercel.json` cấu hình HSTS, `Permissions-Policy`, tách `/api/*` khỏi SPA rewrite |

## 2. Rủi ro còn tồn tại / Cần hoàn tất trước Go-Live thật

1. **Chưa chạy `supabase/DENHUB_V7_1_FINAL_SETUP.sql` trên Supabase thật** (`hedpqmuqjtsowjvnagth.supabase.co`).
2. **Tài khoản `SUPER_OWNER` của TIM (`taminhnghia.com@gmail.com`) đang ở trạng thái `PENDING_VERIFICATION`**.
3. **Chưa có SMTP/Resend thật** cho email xác minh và đặt lại mật khẩu.
4. **Chưa cấu hình & kiểm thử PayOS webhook live** (vẫn đang khóa HTTP `503`).
5. **Chưa gắn rate-limit / CAPTCHA edge** cho việc tạo bản ghi `owner_recovery_requests` công khai.
6. **Cổng tiếp nhận bệnh nhân thật (`patient_intake_gate`) đang khóa `FALSE`**.
7. **Không thể thay thế kiểm thử live (Git/Vercel/Supabase/Browser E2E)** trong sandbox AIS hiện tại.
