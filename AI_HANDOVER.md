# AI_HANDOVER.md — MIT ↔ KEI ↔ AIS Handover Log

## Phiên bàn giao gần nhất (AIS → MIT / KEI / TIM)
- **Phiên bản:** `DENHUB V7.0 + TIM Master Owner Standard V1.0`
- **Commit SHA (từ sandbox AIS):** Không có — thư mục AIS không phải Git repository (`NO_GIT_REPO`).
- **PR #1 / commit `dfb2f8e1`:** Chưa thể đọc/đối chiếu trực tiếp từ sandbox AIS vì không có quyền truy cập GitHub remote/`.git`.

## Việc AI tiếp theo (MIT/KEI) cần làm đầu tiên khi đồng bộ GitHub
1. `git fetch origin && git status` trên repo `https://github.com/taminhnghia/DENHUB`.
2. So sánh diff giữa nhánh `main` (bao gồm PR #1 / `dfb2f8e1`) và bản cập nhật từ AIS; **ưu tiên giữ thay đổi mới trên `main`**, merge có kiểm soát các file mới:
   - `api/health.ts`
   - `api/ai/assistant.ts`
   - `api/webhooks/payos.ts`
   - `src/hooks/useTheme.ts`
   - `src/pages/workspace/SystemSetupPage.tsx`
   - `src/pages/workspace/EnterpriseModulesPage.tsx` (`AiAssistantPage`)
   - `src/pages/workspace/OwnerControlCenterPage.tsx`
   - `src/pages/workspace/CmsAdminPage.tsx`
   - `supabase/migrations/007_denhub_v7_cms_promotions_one_id.sql`
   - `supabase/migrations/008_tim_master_owner_v1.sql`
   - `src/services/timOwner.ts`, `src/config/ecosystemHubs.ts`, `src/services/supabaseDataClient.ts`, `src/services/pushNotifications.ts`
   - `.env.vercel.import.example` và bộ tài liệu `.md`
3. Chạy `npm test && npm run lint && npm run build` sau khi merge.
4. Commit, push nhánh/PR theo quy trình repo và kiểm tra Vercel Preview/Production deployment.
5. Gọi `GET https://denhub-iota.vercel.app/api/health` để đối chiếu trạng thái thật sau deploy.
