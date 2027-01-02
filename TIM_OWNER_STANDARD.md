# TIM MASTER OWNER STANDARD V1.0

**Phạm vi áp dụng:** DENHUB V7.0 và chuẩn liên thông hệ sinh thái công nghệ của TIM.

## 1. Master Owner Profile

| Thuộc tính | Giá trị chuẩn |
|---|---|
| Owner Name | `TIM` |
| Owner Email | `taminhnghia.com@gmail.com` |
| Owner Role | `SUPER_OWNER` |
| Authority Level | `Highest` |
| Scope | `Global` |
| Account Type | `Verified Owner` |
| Route quản trị | `/admin/owner` |
| Trạng thái liên kết hiện tại | `PENDING_VERIFICATION` (chờ xác minh email & gọi RPC trên Supabase thật) |

## 2. Nguyên tắc bảo mật bắt buộc

1. **Không tự cấp quyền bằng email chưa xác minh**: Cột `system_owners.user_id` khởi tạo `NULL` với `verification_status = 'pending_verification'`. Chỉ RPC `public.claim_tim_super_owner()` mới được liên kết khi `auth.users.email` khớp không phân biệt hoa thường **và** `email_confirmed_at IS NOT NULL`.
2. **Không tự đăng ký / tự nâng quyền**: `validateRegistrationRole()` chặn tuyệt đối `super_owner`, `super_admin`, `platform_admin`, `admin`.
3. **Chống xóa, khóa, hạ quyền, chuyển giao trái phép**:
   - Trigger `trg_protect_super_owner` chặn `DELETE` và chặn cấp dưới sửa `user_id`, `role_code`, `owner_email`.
   - Trigger `trg_protect_super_owner_user` chặn `DELETE` hoặc đặt `is_platform_admin = FALSE` trên tài khoản `SUPER_OWNER` đã xác minh.
4. **MFA bắt buộc cho thao tác nhạy cảm**: Nâng/hạ quyền `ADMIN`/`SUPER_ADMIN`/`SUPER_OWNER`, xóa hoặc chuyển giao quyền sở hữu yêu cầu `actorMfaVerified = true`.
5. **Nhật ký kiểm toán chỉ ghi thêm (`owner_audit_logs`)**: Không có policy `UPDATE`/`DELETE` phía client.
6. **Không vượt qua nghĩa vụ bảo mật & pháp lý**: Quyền `SUPER_OWNER` không cho phép bỏ qua quyền riêng tư bệnh nhân, bí mật hồ sơ y tế, RLS lưu trữ bệnh án hoặc cổng khóa tiếp nhận bệnh nhân thật (`patient_intake_gate.allow_real_patient_intake = FALSE`).

## 3. Khôi phục khẩn cấp (Break-Glass)

- Bảng `public.owner_recovery_requests` chỉ ghi nhận yêu cầu ở trạng thái `pending_review` cho các phương thức `email_otp_plus_mfa`, `offline_dns_proof`, hoặc `hardware_key`.
- Không hỗ trợ tự động chiếm quyền (`auto-takeover`).

## 4. Tệp triển khai chính

- SQL bổ sung tương thích ngược: `supabase/migrations/008_tim_master_owner_v1.sql`
- Dịch vụ kiểm tra quyền & danh mục hạ tầng: `src/services/timOwner.ts`
- Trung tâm kiểm soát Owner: `src/pages/workspace/OwnerControlCenterPage.tsx` (`/admin/owner`)
