# ONE ID INTEGRATION — DENHUB V7.0 ↔ TIM ECOSYSTEM

## 1. Kiến trúc 4 Hub thống nhất

Toàn bộ 12 trụ cột DENHUB được tổ chức dưới 4 hub và dùng chung một định danh **One ID** (`src/config/ecosystemHubs.ts`):

| Hub | Vai trò | Phân hệ bao gồm |
|---|---|---|
| **DENHUB Life** | Người tiêu dùng & bệnh nhân | Care, Booking, Patient 360, Connect, GEO 360 |
| **DENHUB Clinic** | Vận hành nha khoa lâm sàng | Clinic Ops, Doctor EHR, Multi-branch, Communications, CMS |
| **DENHUB Trade** | Chuỗi cung ứng & đào tạo | Supply Marketplace, Lab Orders, Academy, Finance & Growth |
| **DENHUB Control** | Quản trị & bảo mật hệ sinh thái | Admin, Intelligence, System Setup, Owner Control (`/admin/owner`) |

## 2. Hợp đồng liên kết danh tính (`external_identity_links`)

Migration `supabase/migrations/007_denhub_v7_cms_promotions_one_id.sql` cung cấp bảng:

- `user_id` (`UUID`, FK → `public.users(id)`)
- `ecosystem` (`'tim_one_id' | 'partner_sso'`)
- `external_subject_id` (`TEXT`, duy nhất theo hệ sinh thái)
- `verified` (`BOOLEAN`, mặc định `FALSE`)

### Nguyên tắc an toàn

- Người dùng chỉ được **đọc** liên kết của chính mình (`user_id = auth.uid()`).
- Chỉ `platform_admin` / quy trình máy chủ đã xác minh mới được tạo hoặc cập nhật trạng thái `verified = TRUE`.
- Liên kết One ID **không tự động nâng quyền** lên `SUPER_OWNER`, `SUPER_ADMIN` hoặc `ADMIN`.
- Token phiên Supabase trong ứng dụng web chỉ lưu **trong bộ nhớ (in-memory)** tại `src/services/supabaseAuth.ts`; không lưu access/refresh token vào `localStorage` hay `sessionStorage`.
- Mất kết nối Supabase ở chế độ `PRODUCTION` sẽ fail-closed, **không tự động chuyển sang chế độ Demo**.
