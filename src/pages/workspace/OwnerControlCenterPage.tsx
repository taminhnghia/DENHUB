import React, { useState } from 'react';
import {
  ShieldAlert,
  Lock,
  ShieldCheck,
  Database,
  Globe,
  Bell,
  FileText,
  Wallet,
  RotateCcw,
  KeyRound,
  Cpu,
  Building2,
} from 'lucide-react';
import { useDenhub } from '../../services/store';
import {
  TIM_MASTER_OWNER_SPEC,
  TIM_ROLE_HIERARCHY,
  TIM_INFRASTRUCTURE_OWNERSHIP,
  isSuperOwnerEmailMatch,
  mapDenhubRoleToTimTier,
} from '../../services/timOwner';
import {
  claimTimSuperOwnerRpc,
  getInMemoryAuthSession,
  isSupabaseAuthConfigured,
} from '../../services/supabaseAuth';
import { LOCALES } from '../../i18n/translations';
import { Button, SectionHeading, StatCell } from '../../components/ui/Primitives';

type OwnerTab = 'overview' | 'rbac' | 'operations' | 'security';

export const OwnerControlCenterPage: React.FC = () => {
  const {
    activeAccount,
    dataset,
    auditLogs,
    envMode,
    featureFlags,
    toggleFeatureFlag,
    locale,
    setLocale,
    navigate,
    notifications,
    pushToast,
  } = useDenhub();

  const isVi = locale === 'vi';
  const [tab, setTab] = useState<OwnerTab>('overview');
  const [claimingOwner, setClaimingOwner] = useState(false);
  const [claimResult, setClaimResult] = useState<{ ok: boolean; message: string } | null>(null);
  const authSession = getInMemoryAuthSession();
  const emailMatchesOwner = isSuperOwnerEmailMatch(authSession.user?.email);
  const emailConfirmed = Boolean(authSession.user?.emailConfirmedAt);
  const hasUuid = Boolean(authSession.user?.id);
  const hasAal2Mfa = authSession.aal === 'aal2';
  const isVerifiedOwnerSession = hasUuid && emailConfirmed && emailMatchesOwner;
  const canInvokeClaimRpc = isVerifiedOwnerSession && hasAal2Mfa && authSession.hasToken;

  const handleClaimSuperOwner = async () => {
    setClaimingOwner(true);
    setClaimResult(null);
    const res = await claimTimSuperOwnerRpc();
    setClaimingOwner(false);
    if (res.ok) {
      const msg = isVi
        ? `Đã liên kết SUPER_OWNER (verified_active) cho UUID ${res.userId} kèm MFA (AAL2).`
        : `Linked SUPER_OWNER (verified_active) for UUID ${res.userId} with MFA (AAL2).`;
      setClaimResult({ ok: true, message: msg });
      pushToast(msg, 'ok');
    } else {
      const msg = res.error || (isVi ? 'Không thể kích hoạt SUPER_OWNER.' : 'Could not claim SUPER_OWNER.');
      setClaimResult({ ok: false, message: msg });
      pushToast(msg, 'warn');
    }
  };

  const actorTier = mapDenhubRoleToTimTier(activeAccount.activeRole);
  const canPreviewInDemo =
    envMode === 'DEMO' &&
    (activeAccount.activeRole === 'super_admin' || activeAccount.activeRole === 'platform_admin');

  if (!isVerifiedOwnerSession && !canPreviewInDemo) {
    return (
      <div className="max-w-lg mx-auto my-16 bg-white border border-[#D6E2E4] rounded-md p-6 text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-[#B42318] mx-auto" />
        <h1 className="text-base font-bold text-[#0F2233]">
          {isVi ? 'Khu vực riêng của SUPER_OWNER' : 'SUPER_OWNER Restricted Area'}
        </h1>
        <p className="text-xs text-[#5D6F80] leading-relaxed">
          {isVi
            ? `Trang /admin/owner yêu cầu tài khoản One ID đã xác minh email ${TIM_MASTER_OWNER_SPEC.ownerEmail} kèm MFA (TOTP). Không cấp quyền chỉ dựa vào email chưa xác minh hoặc thao tác phía trình duyệt.`
            : `/admin/owner requires the verified One ID account ${TIM_MASTER_OWNER_SPEC.ownerEmail} with MFA (TOTP). Unverified emails or client-side flags never grant ownership.`}
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Button size="sm" onClick={() => navigate('/onboarding')}>
            {isVi ? 'Xác thực One ID & MFA' : 'Sign in One ID & MFA'}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/clinic')}>
            {isVi ? 'Quay lại Workspace' : 'Back to Workspace'}
          </Button>
        </div>
      </div>
    );
  }

  const tabs: { id: OwnerTab; label: string }[] = [
    { id: 'overview', label: isVi ? 'Tổng quan & Hạ tầng' : 'Overview & Infra' },
    { id: 'rbac', label: isVi ? 'Phân quyền & Tổ chức' : 'RBAC & Orgs' },
    { id: 'operations', label: isVi ? 'CMS, Tài chính & Flags' : 'CMS, Finance & Flags' },
    { id: 'security', label: isVi ? 'Bảo mật, Sao lưu & Thương hiệu' : 'Security, Backup & Brand' },
  ];

  const supabaseReady = isSupabaseAuthConfigured();
  const unreadAlerts = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-5">
      <SectionHeading
        title={isVi ? 'TIM Owner Control Center (/admin/owner)' : 'TIM Owner Control Center (/admin/owner)'}
        subtitle={
          isVi
            ? `Chủ sở hữu đích: ${TIM_MASTER_OWNER_SPEC.ownerName} · ${TIM_MASTER_OWNER_SPEC.ownerEmail} · Vai trò: SUPER_OWNER (Global)`
            : `Target Owner: ${TIM_MASTER_OWNER_SPEC.ownerName} · ${TIM_MASTER_OWNER_SPEC.ownerEmail} · Role: SUPER_OWNER (Global)`
        }
        action={
          <Button size="sm" variant="secondary" onClick={() => navigate('/admin/system/setup')}>
            {isVi ? 'Thiết lập hệ thống' : 'System Setup'}
          </Button>
        }
      />

      {!isVerifiedOwnerSession && (
        <div className="bg-[#FFF8EB] border border-[#F2D399] rounded-md px-4 py-2.5 text-xs text-[#7A4404] flex items-start gap-2.5">
          <Lock className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {isVi
              ? `Đang xem chế độ kiểm duyệt DEMO (${actorTier}). Quyền SUPER_OWNER thật chỉ được kích hoạt trên máy chủ sau khi xác minh email ${TIM_MASTER_OWNER_SPEC.ownerEmail}, chạy migration 008 và bật MFA (TOTP).`
              : `Viewing in DEMO inspection mode (${actorTier}). Live SUPER_OWNER authority requires verified ${TIM_MASTER_OWNER_SPEC.ownerEmail}, migration 008, and TOTP MFA.`}
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCell
          label={isVi ? 'Trạng thái SUPER_OWNER' : 'SUPER_OWNER Status'}
          value={isVerifiedOwnerSession ? 'VERIFIED' : 'PENDING'}
          note={TIM_MASTER_OWNER_SPEC.ownerEmail}
        />
        <StatCell
          label={isVi ? 'Cơ sở dữ liệu & Auth' : 'Database & Auth'}
          value={supabaseReady ? 'CONFIGURED' : 'LOCKED'}
          note="hedpqmuqjtsowjvnagth.supabase.co"
        />
        <StatCell
          label={isVi ? 'Tiếp nhận bệnh nhân thật' : 'Real Patient Intake'}
          value="LOCKED"
          note={isVi ? 'Chờ audit & pháp lý' : 'Pending audit & legal'}
        />
        <StatCell
          label={isVi ? 'PayOS Live Webhook' : 'PayOS Live Webhook'}
          value="LOCKED"
          note={isVi ? 'HTTP 503 fail-closed' : 'HTTP 503 fail-closed'}
        />
      </div>

      {/* Single-line segmented tab bar */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFF7F6] rounded-md w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap cursor-pointer ${
              tab === t.id ? 'bg-white text-[#0B4F54] shadow-sm' : 'text-[#3E5163] hover:text-[#0F2233]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#0B4F54]" />
                  {isVi ? 'Kích hoạt SUPER_OWNER (Email + UUID + TOTP MFA)' : 'SUPER_OWNER Activation (Email + UUID + TOTP MFA)'}
                </h2>
                <p className="text-[#5D6F80] mt-0.5">
                  {isVi
                    ? 'Máy chủ PostgreSQL bắt buộc xác minh cả 3 điều kiện trước khi gọi claim_tim_super_owner().'
                    : 'PostgreSQL enforces all 3 requirements server-side before claim_tim_super_owner() succeeds.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {!canInvokeClaimRpc && (
                  <Button size="sm" variant="secondary" onClick={() => navigate('/onboarding')}>
                    {isVi ? 'Đăng nhập / Bật MFA' : 'Sign in / Verify MFA'}
                  </Button>
                )}
                <Button size="sm" disabled={!canInvokeClaimRpc || claimingOwner} onClick={handleClaimSuperOwner}>
                  {claimingOwner
                    ? isVi ? 'Đang kích hoạt...' : 'Activating...'
                    : isVi ? 'Liên kết SUPER_OWNER' : 'Claim SUPER_OWNER'}
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-mono text-[11px]">
              <div className={`px-3 py-2 rounded border ${emailMatchesOwner && emailConfirmed ? 'bg-[#E9F7F1] border-[#B7E4CF] text-[#117A54]' : 'bg-[#F7FAFA] border-[#D6E2E4] text-[#5D6F80]'}`}>
                1. Email: {emailMatchesOwner && emailConfirmed ? 'VERIFIED' : 'PENDING'} ({TIM_MASTER_OWNER_SPEC.ownerEmail})
              </div>
              <div className={`px-3 py-2 rounded border ${hasUuid ? 'bg-[#E9F7F1] border-[#B7E4CF] text-[#117A54]' : 'bg-[#F7FAFA] border-[#D6E2E4] text-[#5D6F80]'}`}>
                2. UUID: {hasUuid ? authSession.user?.id.slice(0, 8) + '…' : 'NOT_SIGNED_IN'}
              </div>
              <div className={`px-3 py-2 rounded border ${hasAal2Mfa ? 'bg-[#E9F7F1] border-[#B7E4CF] text-[#117A54]' : 'bg-[#F7FAFA] border-[#D6E2E4] text-[#5D6F80]'}`}>
                3. TOTP MFA: {hasAal2Mfa ? 'AAL2 VERIFIED' : authSession.aal === 'aal1' ? 'AAL1 (CHƯA XÁC MINH MFA)' : 'PENDING'}
              </div>
            </div>
            {claimResult && (
              <div className={`px-3 py-2 rounded border text-xs ${claimResult.ok ? 'bg-[#E9F7F1] border-[#B7E4CF] text-[#117A54]' : 'bg-[#FEF3F2] border-[#FECDCA] text-[#B42318]'}`}>
                {claimResult.message}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#D6E2E4] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0F2233] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#0B4F54]" />
                {isVi ? 'Sở hữu hạ tầng & dịch vụ (chưa báo chuyển nếu chưa có xác nhận)' : 'Infrastructure Ownership (no false transfer claims)'}
              </h2>
              <span className="text-[11px] font-mono text-[#5D6F80]">{TIM_MASTER_OWNER_SPEC.ownerEmail}</span>
            </div>
            <table className="w-full text-xs min-w-[700px]">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2.5 px-4">{isVi ? 'Dịch vụ' : 'Service'}</th>
                  <th className="py-2.5 px-4">{isVi ? 'Tài nguyên hiện hữu' : 'Existing resource'}</th>
                  <th className="py-2.5 px-4">{isVi ? 'Trạng thái' : 'Status'}</th>
                  <th className="py-2.5 px-4">{isVi ? 'Hành động cần xác nhận' : 'Required confirmation'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                {TIM_INFRASTRUCTURE_OWNERSHIP.map((item) => (
                  <tr key={item.service}>
                    <td className="py-2.5 px-4 font-semibold text-[#0F2233]">{item.service}</td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#3E5163]">{item.resource}</td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#7A4404]">{item.status}</td>
                    <td className="py-2.5 px-4 text-[#3E5163]">{isVi ? item.noteVi : item.noteEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-2 text-xs">
              <p className="font-semibold text-[#0F2233] flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#0B4F54]" /> One ID (TIM Ecosystem)
              </p>
              <p className="text-[#3E5163] leading-relaxed">
                {isVi
                  ? 'Định danh chủ sở hữu tách biệt quyền theo từng ứng dụng; không chia sẻ mật khẩu/token giữa các dự án. Liên kết qua public.external_identity_links.'
                  : 'Unified owner identity with per-app authorization; no shared passwords or tokens across apps. Linked via public.external_identity_links.'}
              </p>
            </div>
            <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-2 text-xs">
              <p className="font-semibold text-[#0F2233] flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-[#0B4F54]" /> {isVi ? 'Trung tâm thông báo' : 'Notifications Center'}
              </p>
              <p className="text-[#3E5163] tabular-nums">
                {isVi ? `${unreadAlerts} thông báo chưa đọc · Tự động lọc PII lâm sàng.` : `${unreadAlerts} unread · Clinical PII redacted automatically.`}
              </p>
              <button onClick={() => navigate('/workspace/communications')} className="text-[#0B4F54] font-medium hover:underline cursor-pointer">
                {isVi ? 'Mở trung tâm liên lạc →' : 'Open communications →'}
              </button>
            </div>
            <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-2 text-xs">
              <p className="font-semibold text-[#0F2233] flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-[#0B4F54]" /> {isVi ? 'Trợ lý AI quản trị' : 'Admin AI Governance'}
              </p>
              <p className="text-[#3E5163] leading-relaxed">
                {isVi
                  ? 'Tùy chọn GEMINI_API_KEY ở máy chủ. Cấm tự động chẩn đoán, kê đơn hoặc gửi dữ liệu bệnh nhân ra ngoài.'
                  : 'Optional server-side GEMINI_API_KEY. Clinical auto-diagnosis, prescribing, and patient PII export are strictly disabled.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'rbac' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#D6E2E4] text-sm font-semibold text-[#0F2233]">
              {isVi ? 'Thang phân quyền chuẩn TIM (8 cấp)' : 'Standardized TIM Hierarchy (8 Tiers)'}
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2 px-4">#</th>
                  <th className="py-2 px-4">{isVi ? 'Cấp quyền' : 'Tier'}</th>
                  <th className="py-2 px-4">{isVi ? 'Phạm vi' : 'Scope'}</th>
                  <th className="py-2 px-4">{isVi ? 'Bắt buộc MFA' : 'MFA Required'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                {TIM_ROLE_HIERARCHY.map((r) => (
                  <tr key={r.tier}>
                    <td className="py-2 px-4 font-mono tabular-nums text-[#5D6F80]">{r.rank}</td>
                    <td className="py-2 px-4 font-semibold text-[#0F2233]">
                      {r.tier} · <span className="font-normal text-[#5D6F80]">{isVi ? r.labelVi : r.labelEn}</span>
                    </td>
                    <td className="py-2 px-4 text-[#3E5163]">{r.scope}</td>
                    <td className="py-2 px-4 font-mono text-[11px] text-[#0B4F54]">{r.requiresMfa ? 'REQUIRED' : 'OPTIONAL'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-[#D6E2E4] rounded-md p-4 text-xs space-y-2">
              <h3 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[#0B4F54]" />
                {isVi ? 'Tổ chức & Người dùng hiện có' : 'Organizations & Users'}
              </h3>
              <p className="text-[#3E5163] tabular-nums">
                {isVi
                  ? `${dataset.organizations.length} tổ chức · ${dataset.branches.length} chi nhánh · ${dataset.practitioners.length} bác sĩ (dữ liệu mẫu DEMO)`
                  : `${dataset.organizations.length} orgs · ${dataset.branches.length} branches · ${dataset.practitioners.length} dentists (DEMO dataset)`}
              </p>
              <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/admin')}>
                {isVi ? 'Mở quản trị RBAC & Người dùng' : 'Open RBAC & Users'}
              </Button>
            </div>
            <div className="bg-[#EFF7F6] border border-[#D6E2E4] rounded-md p-4 text-xs space-y-1.5 text-[#0F2233]">
              <p className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#117A54]" />
                {isVi ? 'Chốt bảo vệ SUPER_OWNER' : 'SUPER_OWNER Protections'}
              </p>
              <p className="text-[#3E5163]">· {isVi ? 'Cấm cấp dưới xóa, khóa, hạ quyền hoặc chuyển nhượng.' : 'Subordinates cannot delete, lock, demote, or transfer.'}</p>
              <p className="text-[#3E5163]">· {isVi ? 'Cấm tự đăng ký hoặc tự nâng quyền qua profile/API.' : 'No self-registration or profile/API escalation.'}</p>
              <p className="text-[#3E5163]">· {isVi ? 'Gắn với auth.users.id bất biến sau khi xác minh email.' : 'Bound to immutable auth.users.id after email verification.'}</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'operations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#0B4F54]" />
              {isVi ? 'CMS, Nội dung & Ưu đãi' : 'CMS, Content & Promotions'}
            </h3>
            <p className="text-[#3E5163]">
              {isVi
                ? 'Quản lý bài viết, banner, FAQ và chương trình ưu đãi chăm sóc dự phòng (public.cms_contents & public.promotions).'
                : 'Manage articles, banners, FAQs, and preventive-care offers (public.cms_contents & public.promotions).'}
            </p>
            <Button size="sm" onClick={() => navigate('/workspace/cms')}>
              {isVi ? 'Mở CMS & Ưu đãi' : 'Open CMS & Offers'}
            </Button>
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-[#0B4F54]" />
              {isVi ? 'Tài chính & PayOS' : 'Finance & PayOS'}
            </h3>
            <p className="text-[#3E5163]">
              {isVi
                ? 'Endpoint /api/webhooks/payos.ts đang khóa HTTP 503 đến khi bật PAYOS_LIVE_ENABLED và xác minh HMAC-SHA256.'
                : 'Server endpoint /api/webhooks/payos.ts fails closed (HTTP 503) until PAYOS_LIVE_ENABLED and HMAC-SHA256 verification are active.'}
            </p>
            <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/finance')}>
              {isVi ? 'Mở tài chính & công nợ' : 'Open Finance & AR'}
            </Button>
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md p-4 md:col-span-2">
            <h3 className="text-sm font-semibold text-[#0F2233] mb-3">{isVi ? 'Quản trị Feature Flags' : 'Feature Flags Control'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {Object.entries(featureFlags).map(([flag, enabled]) => {
                const lockedFlag = flag === 'payos_live_webhook' || flag === 'dicom_diagnostic_mode';
                return (
                  <div key={flag} className="flex items-center justify-between gap-2 p-2.5 border border-[#D6E2E4] rounded bg-[#F7FAFA]">
                    <span className="font-mono text-[11px] truncate text-[#0F2233]">{flag}</span>
                    <button
                      type="button"
                      disabled={lockedFlag}
                      onClick={() => {
                        toggleFeatureFlag(flag);
                        pushToast(isVi ? `Đã cập nhật cờ ${flag} (DEMO).` : `Toggled ${flag} (DEMO).`, 'info');
                      }}
                      className={`px-2 py-0.5 text-[11px] font-mono rounded border cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                        enabled ? 'bg-[#E9F7F1] text-[#117A54] border-[#B7E4CF]' : 'bg-white text-[#5D6F80] border-[#D6E2E4]'
                      }`}
                    >
                      {lockedFlag ? 'LOCKED' : enabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#D6E2E4] text-sm font-semibold text-[#0F2233]">
              {isVi ? 'Nhật ký bảo mật & quyền (mới nhất)' : 'Security & Privilege Audit Logs'}
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2 px-4">{isVi ? 'Thời gian' : 'Time'}</th>
                  <th className="py-2 px-4">{isVi ? 'Tác nhân' : 'Actor'}</th>
                  <th className="py-2 px-4">{isVi ? 'Hành động' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                {auditLogs.slice(0, 8).map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 px-4 font-mono tabular-nums text-[#5D6F80]">{log.timestamp.slice(0, 16)}</td>
                    <td className="py-2 px-4 text-[#0F2233]">{log.actor}</td>
                    <td className="py-2 px-4 text-[#3E5163]">{log.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 space-y-4 text-xs">
            <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#0B4F54]" />
                {isVi ? 'Thương hiệu & Ngôn ngữ' : 'Brand & Language'}
              </h3>
              <p className="text-[#5D6F80]">DENHUB · #0B4F54 · Plus Jakarta Sans · IBM Plex Mono</p>
              <div className="flex flex-wrap gap-1.5">
                {LOCALES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLocale(l.code)}
                    className={`px-2.5 py-1 rounded border cursor-pointer ${
                      locale === l.code ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-[#F7FAFA] border-[#D6E2E4] text-[#3E5163]'
                    }`}
                  >
                    {l.short}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-2">
              <h3 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4 text-[#0B4F54]" />
                {isVi ? 'Sao lưu, Phục hồi & Rollback' : 'Backup, Recovery & Rollback'}
              </h3>
              <p className="text-[#3E5163] leading-relaxed">
                {isVi
                  ? 'Bật Supabase PITR / scheduled pg_dump trước khi Go Live. Rollback frontend tức thì qua Vercel Instant Rollback. Khôi phục quyền sở hữu qua public.owner_recovery_requests.'
                  : 'Enable Supabase PITR / scheduled pg_dump prior to Go Live. Roll back frontend via Vercel Instant Rollback. Break-glass recovery runs through public.owner_recovery_requests.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
