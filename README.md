# DENHUB V7.0 — Unified Production Dental Ecosystem

Hệ sinh thái nha khoa thống nhất **DENHUB** (tổ chức thành 4 hub: **DENHUB Life**, **DENHUB Clinic**, **DENHUB Trade**, **DENHUB Control**), tích hợp **One ID**, **PWA**, bảo mật **Supabase Auth / TOTP MFA / RLS**, và chuẩn **TIM Master Owner Standard V1.0**.

- Repository mục tiêu: `https://github.com/taminhnghia/DENHUB`
- Production URL mục tiêu: `https://denhub-iota.vercel.app/`
- Supabase Project hiện hữu: `https://hedpqmuqjtsowjvnagth.supabase.co` (**không** tạo project mới, **không** chạy lại SQL khởi tạo 68 bảng)

## Các điểm nổi bật V7.0 & TIM Owner V1.0

- **4 Hub thống nhất** (`src/config/ecosystemHubs.ts`) giữ nguyên toàn bộ 12 trụ cột nghiệp vụ hiện hữu.
- **PWA** hoàn chỉnh (`vite-plugin-pwa`, biểu tượng PNG 192/512/maskable/apple-touch-icon, nút cài đặt ứng dụng, cảnh báo offline không fallback sang Demo).
- **Bảo mật phiên & Fail-Closed**: token chỉ lưu trong bộ nhớ, hỗ trợ TOTP MFA và làm mới phiên; mất kết nối Supabase ở chế độ `PRODUCTION` tuyệt đối không chuyển sang Demo.
- **TIM Master Owner Standard V1.0**: Trung tâm quản trị tại `/admin/owner`, chuẩn 8 cấp quyền (`SUPER_OWNER` → `GUEST`), liên kết bắt buộc xác minh email + UUID cho `taminhnghia.com@gmail.com`.
- **Khóa an toàn mặc định**: PayOS webhook (`/api/webhooks/payos.ts`) khóa HTTP `503` đến khi cấu hình & xác minh HMAC; cổng tiếp nhận bệnh nhân thật (`patient_intake_gate`) khóa `FALSE` đến khi hoàn tất kiểm tra bảo mật & pháp lý.

## Phát triển & Kiểm thử cục bộ

```bash
npm install
npm test
npm run lint
npm run build
```

## Triển khai & Tài liệu liên quan

- `.env.vercel.import.example` — Mẫu biến môi trường duy nhất để nhập lên Vercel.
- `TIM_OWNER_STANDARD.md` — Quy chuẩn Master Owner V1.0.
- `OWNER_SETUP_GUIDE.md` — Hướng dẫn chạy migration `007`/`008` và liên kết `SUPER_OWNER`.
- `OWNER_ACCESS_MATRIX.md` — Bảng ánh xạ 8 cấp quyền TIM.
- `ONE_ID_INTEGRATION.md` — Thiết kế 4 hub và liên kết One ID.
- `SECURITY_REPORT.md`, `SETUP_STATUS.md`, `GO_LIVE_CHECKLIST.md`, `FEATURE_MATRIX.md`, `CHANGELOG.md`.
