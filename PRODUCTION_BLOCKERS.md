# Production Blockers — DENHUB V7.1 Commercial Release

Không mở lưu lượng bệnh nhân/thanh toán thương mại thật trước khi xử lý toàn bộ các điểm chặn sau:

1. **Chạy SQL cộng thêm V7.1 trên Supabase thật (`BLOCKED`):** Chạy `supabase/DENHUB_V7_1_FINAL_SETUP.sql` (hợp nhất `007`, `008` và `geo_directory_entries`) trên `hedpqmuqjtsowjvnagth.supabase.co`. **Không** reset DB và **không** chạy lại `DENHUB_PRODUCTION_SETUP.sql` (68 bảng baseline).
2. **Nạp dữ liệu cơ sở nha khoa thật (`BLOCKED`):** Hiện `geo_directory_entries` / `branches` chưa được truy vấn live từ sandbox; bản đồ Production sẽ hiển thị rỗng an toàn (fail-closed) cho đến khi dữ liệu thật có nguồn xác minh được đồng bộ.
3. **Liên kết `SUPER_OWNER` của TIM (`BLOCKED`):** Xác minh `email_confirmed_at` + bật TOTP MFA cho `taminhnghia.com@gmail.com` rồi gọi RPC `claim_tim_super_owner()`.
4. **Kiểm thử RLS âm & Storage riêng tư live (`BLOCKED`):** Chạy kiểm thử chéo tổ chức/chi nhánh/bệnh nhân và xác nhận 6 bucket y tế private trả `403` cho truy cập trái phép.
5. **PayOS Live Webhook (`LOCKED — HTTP 503`):** Giữ `PAYOS_LIVE_ENABLED=false` đến khi cấu hình `PAYOS_CHECKSUM_KEY` và kiểm thử chữ ký HMAC thật.
6. **SMTP / Resend / Push VAPID (`BLOCKED`):** Cấu hình khóa gửi email xác minh/đặt lại mật khẩu và khóa Push thật trước khi bật thông báo sản xuất.
7. **Git Sync & Live Vercel Deploy (`NOT_RUN_IN_SANDBOX`):** Sandbox AIS không chứa `.git` và không có `package-lock.json` (dùng `bun.lock`); cần đồng bộ lên `github.com/taminhnghia/DENHUB`, deploy `https://denhub-iota.vercel.app/`, và kiểm tra `/api/health`.
8. **QA trình duyệt Desktop/Mobile & Bảo mật/Pháp lý độc lập (`NOT_RUN`):** Chụp/kiểm thử bản đồ MapLibre + Leaflet thực tế trên desktop/mobile, kiểm thử xâm nhập, WAF/rate-limit (`owner_recovery_requests`), backup/restore, hóa đơn điện tử và tuân thủ bảo vệ dữ liệu y tế/cá nhân.
