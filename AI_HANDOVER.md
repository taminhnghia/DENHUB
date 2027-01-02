# AI_HANDOVER.md — MIT ↔ KEI ↔ AIS Handover Log

## Phiên bàn giao cuối V7.1.0 (AIS → MIT / KEI / TIM)
- **Phiên bản:** `DENHUB V7.1.0` (`package.json` `7.1.0`, `packageManager: "bun@1.4.5"`)
- **GitHub `main` hiện tại (đã xác minh qua GitHub API công khai):** `436e3808b477dbf3adcb8cb88f7917bdc24e1666` (`2027-01-02T05:41:21Z`, `feat(pwa): upgrade to v7.1 with robust chunk error recovery`).
- **Vercel Production hiện tại (`https://denhub-iota.vercel.app/`):** đang chạy đúng commit **`436e3808b477`** (`/` `200`, `/map` `200`, `sw.js` `denhub-v7.1`, chunks `SmartMapPage` / `MapLibreCanvas` / `LeafletFallbackCanvas` đều `200`, `POST /api/webhooks/payos` `503`, `GET /api/health` `200` nhưng `database: NOT_CONFIGURED` và vẫn in chuỗi cũ `DENHUB V7.0 + TIM Owner V1.0`).
- **Lý do chưa tự push/deploy/chạy SQL từ AIS sandbox:** không có `.git`, không có GitHub/Vercel token, không có `DATABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`, không có trình duyệt headless.

## File closure đã sửa ở vòng này (cần MIT đồng bộ lên `main` & redeploy)
1. `api/health.ts` — cập nhật `version` → `'DENHUB V7.1.0 + TIM Owner V1.0'`, làm rõ mô tả `DENHUB_V7_1_FINAL_SETUP.sql` và `AAL2` MFA.
2. `supabase/DENHUB_V7_1_FINAL_SETUP.sql` — bổ sung `public.is_super_owner_mfa()` và bắt buộc `COALESCE(auth.jwt() ->> 'aal', '') = 'aal2'` trong `public.claim_tim_super_owner()`.
3. `src/services/supabaseAuth.ts` — bổ sung `getInMemoryAuthAal()` và `claimTimSuperOwnerRpc()`.
4. `src/pages/workspace/OwnerControlCenterPage.tsx` — gắn thẻ kích hoạt `SUPER_OWNER` 3 chốt (Email xác minh + UUID + TOTP MFA `AAL2`) gọi `claimTimSuperOwnerRpc()`.
5. `package.json` — khai báo `"packageManager": "bun@1.4.5"` (khớp `bun.lock`, giữ nguyên `"version": "7.1.0"`).
6. `tests/denhub.test.ts` — thêm test kiểm tra `AAL2` SQL, `claimTimSuperOwnerRpc()`, `health.version` `7.1.0` và `packageManager` `bun@1.4.5`.
7. `README.md`, `SETUP_STATUS.md`, `GO_LIVE_CHECKLIST.md`, `AI_HANDOVER.md`.

## Lệnh CI chuẩn (gợi ý cho `.github/workflows/ci.yml` — hiện repo chưa có)
```yaml
name: CI
on: [push, pull_request]
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: 1.4.5
      - run: bun install --frozen-lockfile
      - run: bun run test
      - run: bun run lint
      - run: bun run build
```

## Thứ tự đóng Go-Live cho MIT / TIM
1. Merge/push 7 mục file trên vào `github.com/taminhnghia/DENHUB` `main` → đợi Vercel redeploy xanh.
2. Điền biến Encrypted còn thiếu trên Vercel (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET_MEDICAL`), giữ `PAYOS_LIVE_ENABLED=false` & `PATIENT_INTAKE_LOCKED=true`.
3. Chạy `supabase/DENHUB_V7_1_FINAL_SETUP.sql` trên Supabase `hedpqmuqjtsowjvnagth.supabase.co` (**không** reset 68 bảng).
4. Đăng nhập `taminhnghia.com@gmail.com` → xác minh TOTP MFA (`AAL2`) → bấm **Liên kết SUPER_OWNER** tại `/admin/owner`.
5. Nạp dữ liệu nha khoa thật có nguồn xác minh vào `geo_directory_entries` → test Chrome Desktop & Mobile thực tế → xác nhận `GET /api/health` báo `DENHUB V7.1.0 + TIM Owner V1.0`.
