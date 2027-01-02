# OWNER ACCESS MATRIX — TIM 8-TIER HIERARCHY

> Chuẩn hóa toàn bộ 25+ vai trò nghiệp vụ hiện có của DENHUB vào 8 cấp quyền TIM mà **không xóa hoặc đổi tên** bất kỳ vai trò miền nào.

| Cấp | Vai trò chuẩn | Rank | Phạm vi | Bắt buộc MFA thao tác nhạy cảm | Vai trò DENHUB ánh xạ |
|---|---|---|---|---|---|
| 1 | `SUPER_OWNER` | 1 | Global | Có | `super_owner` (chỉ TIM sau khi xác minh email + UUID) |
| 2 | `SUPER_ADMIN` | 2 | Global | Có | `super_admin` |
| 3 | `ADMIN` | 3 | Global / Org | Có | `platform_admin`, `chain_admin`, `clinic_owner`, `compliance_officer` |
| 4 | `MANAGER` | 4 | Org / Branch | Không bắt buộc | `clinic_manager`, `branch_manager`, `lab_manager`, `procurement_manager`, `inventory_manager`, `marketing_manager` |
| 5 | `STAFF` | 5 | Org / Branch | Không | `dentist`, `dental_assistant`, `receptionist`, `treatment_coordinator`, `cashier`, `accountant`, `lab_technician`, `support_agent`, `hr_manager` |
| 6 | `MEMBER` | 6 | Partner / Org | Không | `supplier`, `marketplace_seller`, `instructor`, `insurance_partner`, `family_manager` |
| 7 | `USER` | 7 | Self | Không | `patient` |
| 8 | `GUEST` | 8 | Public | Không | `guest` |

## Quy tắc bảo vệ thao tác quyền (`canModifyTargetRole`)

| Hành động | `SUPER_OWNER` (MFA) | `SUPER_OWNER` (chưa MFA) | `SUPER_ADMIN` / `ADMIN` | `MANAGER` trở xuống |
|---|---|---|---|---|
| Xóa / khóa / hạ quyền / chuyển giao `SUPER_OWNER` | Theo quy trình khôi phục | Chặn | Chặn | Chặn |
| Gán quyền `SUPER_OWNER` | Cho phép (nếu đủ điều kiện) | Chặn | Chặn | Chặn |
| Gán quyền `SUPER_ADMIN` / `ADMIN` | Cho phép | Chặn | Chặn (nếu vượt rank hoặc thiếu MFA) | Chặn |
| Tự đăng ký tài khoản Admin/Owner | Chặn | Chặn | Chặn | Chặn |
| Đọc hồ sơ bệnh nhân thật khi chưa có quyền lâm sàng | Bị ràng buộc bởi RLS & pháp lý | Chặn | Chặn | Chặn |

Nguồn thực thi chuẩn: `src/services/timOwner.ts`, `src/services/authz.ts`, `src/services/productionContracts.ts`, `supabase/migrations/008_tim_master_owner_v1.sql`.
