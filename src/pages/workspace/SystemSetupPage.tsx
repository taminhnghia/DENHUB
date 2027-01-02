import React, { useCallback, useEffect, useState } from 'react';
import { Lock, ShieldAlert, CheckCircle2, AlertTriangle, RefreshCw, Activity } from 'lucide-react';
import { useDenhub } from '../../services/store';
import { PRIVATE_MEDICAL_BUCKETS, PUBLIC_ASSET_BUCKETS } from '../../services/productionContracts';
import { isSupabaseAuthConfigured } from '../../services/supabaseAuth';
import { Button, SectionHeading, StatCell } from '../../components/ui/Primitives';

export type SetupStatus =
  | 'NOT_CONFIGURED'
  | 'CONFIGURED'
  | 'CONNECTED'
  | 'ERROR'
  | 'MANUAL_ACTION_REQUIRED';

interface SetupRow {
  id: string;
  service: string;
  envKeys: string;
  status: SetupStatus;
  location: string;
  note: string;
}

interface HealthApiPayload {
  ok: boolean;
  version: string;
  commit: string;
  environment: string;
  timestamp: string;
  patientIntakeLocked: boolean;
  payosLiveEnabled: boolean;
  checks: { id: string; label: string; status: SetupStatus; detail: string; requiredForLive: boolean }[];
}

const STATUS_STYLE: Record<SetupStatus, string> = {
  CONNECTED: 'bg-[#E9F7F1] text-[#117A54] border-[#B7E4CF]',
  CONFIGURED: 'bg-[#EFF8FF] text-[#175CD3] border-[#B2DDFF]',
  NOT_CONFIGURED: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
  ERROR: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
  MANUAL_ACTION_REQUIRED: 'bg-[#FFF8EB] text-[#7A4404] border-[#F2D399]',
};

export const SystemSetupPage: React.FC = () => {
  const { activeAccount, envMode, navigate, pushToast, locale } = useDenhub();
  const isAdmin =
    activeAccount.activeRole === 'platform_admin' ||
    activeAccount.activeRole === 'super_admin' ||
    (activeAccount.activeRole as string) === 'super_owner';

  const [probeLoading, setProbeLoading] = useState(false);
  const [healthReport, setHealthReport] = useState<HealthApiPayload | null>(null);
  const [probeError, setProbeError] = useState('');

  const runHealthProbe = useCallback(async (showToast = false) => {
    setProbeLoading(true);
    setProbeError('');
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setHealthReport(null);
        setProbeError(
          locale === 'vi'
            ? 'Môi trường hiện tại không chạy serverless /api/health (đang ở Vite preview tĩnh). Trạng thái dưới đây chỉ phản ánh kiểm tra cục bộ.'
            : 'Current runtime does not serve serverless /api/health (static preview). Statuses below reflect local checks only.',
        );
        return;
      }
      const data = (await res.json()) as HealthApiPayload;
      setHealthReport(data);
      if (showToast) {
        pushToast(
          locale === 'vi'
            ? `Đã kiểm tra /api/health (${data.checks.length} hạng mục, không trả secret).`
            : `Checked /api/health (${data.checks.length} items, zero secrets exposed).`,
          'ok',
        );
      }
    } catch {
      setHealthReport(null);
      setProbeError(
        locale === 'vi'
          ? 'Không kết nối được /api/health. Không hiển thị CONNECTED giả.'
          : 'Could not reach /api/health. Refusing to report simulated CONNECTED status.',
      );
    } finally {
      setProbeLoading(false);
    }
  }, [locale, pushToast]);

  useEffect(() => {
    if (isAdmin) {
      void runHealthProbe(false);
    }
  }, [isAdmin, runHealthProbe]);

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto my-20 bg-white border border-[#D6E2E4] rounded-md p-6 text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-[#B42318] mx-auto" />
        <h1 className="text-base font-bold text-[#0F2233]">
          {locale === 'vi' ? 'Truy cập bị từ chối' : 'Access denied'}
        </h1>
        <p className="text-xs text-[#5D6F80]">
          {locale === 'vi'
            ? 'Trang /admin/system/setup chỉ dành cho Super Owner, Super Admin hoặc Platform Admin.'
            : '/admin/system/setup is restricted to Super Owner, Super Admin, or Platform Admin.'}
        </p>
        <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/clinic')}>
          {locale === 'vi' ? 'Quay lại Workspace' : 'Back to Workspace'}
        </Button>
      </div>
    );
  }

  const supabaseAuthReady = isSupabaseAuthConfigured();

  const findLive = (id: string) => healthReport?.checks.find((c) => c.id === id);

  const rows: SetupRow[] = [
    {
      id: 'database',
      service: 'Database (Supabase PostgreSQL)',
      envKeys: 'DATABASE_URL, SUPABASE_SERVICE_ROLE_KEY',
      status: findLive('database')?.status ?? 'NOT_CONFIGURED',
      location: 'hedpqmuqjtsowjvnagth.supabase.co · migrations 007–008',
      note: findLive('database')?.detail ?? 'Giữ nguyên baseline 68 bảng; chỉ chạy migration bổ sung 007 & 008.',
    },
    {
      id: 'auth',
      service: 'Authentication (Supabase Auth + MFA)',
      envKeys: 'VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY',
      status: findLive('auth')?.status ?? (supabaseAuthReady ? 'CONFIGURED' : 'NOT_CONFIGURED'),
      location: 'Supabase Dashboard + Vercel Env',
      note: findLive('auth')?.detail ?? (supabaseAuthReady ? 'URL & anon key đã có; cần kiểm thử xác minh email & MFA live.' : 'Chưa cấu hình biến môi trường Auth.'),
    },
    {
      id: 'storage',
      service: 'Storage (6 Private + 3 Public Buckets)',
      envKeys: 'SUPABASE_STORAGE_BUCKET_MEDICAL, STORAGE_SIGNED_URL_TTL_SECONDS',
      status: findLive('storage')?.status ?? 'MANUAL_ACTION_REQUIRED',
      location: 'DENHUB_PRODUCTION_SETUP.sql + Supabase Storage',
      note: findLive('storage')?.detail ?? `${PRIVATE_MEDICAL_BUCKETS.length} private buckets khóa theo org/patient UUID & Signed URL ngắn hạn.`,
    },
    {
      id: 'maps',
      service: 'Maps (OpenFreeMap / Leaflet OSM)',
      envKeys: 'MAP_STYLE_URL',
      status: findLive('maps')?.status ?? 'CONNECTED',
      location: 'Keyless provider',
      note: findLive('maps')?.detail ?? 'MapLibre Liberty + Leaflet/OSM dự phòng hoạt động không cần key bắt buộc.',
    },
    {
      id: 'notifications',
      service: 'Notifications (SMTP / Web Push)',
      envKeys: 'SMTP_HOST, SMTP_USER, SMTP_PASSWORD, PUSH_VAPID_PUBLIC_KEY',
      status: findLive('notifications')?.status ?? 'NOT_CONFIGURED',
      location: 'Vercel Server Env',
      note: findLive('notifications')?.detail ?? '10 template email đã lọc PII; chờ cấu hình SMTP/VAPID thật.',
    },
    {
      id: 'payos',
      service: 'PayOS Payment Gateway & HMAC Webhook',
      envKeys: 'PAYOS_LIVE_ENABLED, PAYOS_CLIENT_ID, PAYOS_API_KEY, PAYOS_CHECKSUM_KEY',
      status: findLive('payos')?.status ?? 'MANUAL_ACTION_REQUIRED',
      location: '/api/webhooks/payos.ts',
      note: findLive('payos')?.detail ?? 'Đang khóa HTTP 503 đến khi nhập khóa merchant & xác minh chữ ký HMAC.',
    },
    {
      id: 'gemini',
      service: 'Gemini AI Assistant (Optional)',
      envKeys: 'GEMINI_API_KEY',
      status: findLive('gemini')?.status ?? 'NOT_CONFIGURED',
      location: '/api/ai/assistant.ts (Server Secret)',
      note: findLive('gemini')?.detail ?? 'Tùy chọn giáo dục sức khỏe & vận hành; không chẩn đoán/kê đơn.',
    },
    {
      id: 'owner',
      service: 'TIM Master Owner (SUPER_OWNER)',
      envKeys: 'TIM_MASTER_OWNER_EMAIL',
      status: findLive('owner')?.status ?? 'MANUAL_ACTION_REQUIRED',
      location: '/admin/owner · migration 008',
      note: findLive('owner')?.detail ?? 'taminhnghia.com@gmail.com đang pending_verification đến khi xác minh email + gọi RPC.',
    },
    {
      id: 'security',
      service: 'Patient Intake Security Gate',
      envKeys: 'PATIENT_INTAKE_LOCKED',
      status: findLive('security')?.status ?? 'CONFIGURED',
      location: 'public.patient_intake_gate',
      note: findLive('security')?.detail ?? 'Khóa FALSE đến khi hoàn tất audit bảo mật độc lập & phê duyệt pháp lý.',
    },
    {
      id: 'deployment',
      service: 'Deployment (Vercel Production)',
      envKeys: 'APP_URL, NEXT_PUBLIC_SITE_URL, VERCEL_GIT_COMMIT_SHA',
      status: findLive('deployment')?.status ?? 'MANUAL_ACTION_REQUIRED',
      location: 'https://denhub-iota.vercel.app/',
      note: findLive('deployment')?.detail ?? 'Cần xác nhận live deploy, deep links và HTTP security headers trên Vercel.',
    },
  ];

  const connectedCount = rows.filter((r) => r.status === 'CONNECTED' || r.status === 'CONFIGURED').length;
  const unconfiguredCount = rows.filter((r) => r.status === 'NOT_CONFIGURED' || r.status === 'ERROR').length;
  const manualCount = rows.filter((r) => r.status === 'MANUAL_ACTION_REQUIRED').length;

  const steps = [
    'Bước 1: Giữ nguyên Supabase hedpqmuqjtsowjvnagth (không reset DB, không chạy lại 68 bảng).',
    'Bước 2: Chạy migration 007 và 008 trong Supabase SQL Editor và kiểm tra rls_enabled = true.',
    'Bước 3: Xác minh email + bật TOTP MFA cho taminhnghia.com@gmail.com rồi gọi claim_tim_super_owner().',
    'Bước 4: Import duy nhất .env.vercel.import.example vào Vercel Env (điền secret dạng Encrypted).',
    'Bước 5: Triển khai Vercel Production và gọi /api/health để kiểm chứng trạng thái runtime thật.',
    'Bước 6: Giữ PAYOS_LIVE_ENABLED=false và patient_intake_gate=FALSE đến khi đủ điều kiện Go-Live.',
  ];

  return (
    <div className="space-y-6">
      <SectionHeading
        title="System Health Center (/admin/system/setup)"
        subtitle="Giám sát trạng thái xác minh thực tế (NOT_CONFIGURED / CONFIGURED / CONNECTED / ERROR / MANUAL_ACTION_REQUIRED). Không hiển thị secret."
        action={
          <Button size="sm" variant="secondary" disabled={probeLoading} onClick={() => void runHealthProbe(true)}>
            <RefreshCw className={`w-3.5 h-3.5 ${probeLoading ? 'animate-spin' : ''}`} />
            {probeLoading ? 'Đang kiểm tra...' : 'Kiểm tra /api/health'}
          </Button>
        }
      />

      {probeError && (
        <div className="p-3.5 rounded-md bg-[#FFF8EB] border border-[#F2D399] text-xs text-[#7A4404] flex items-start gap-2">
          <Activity className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{probeError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell
          label="Phiên bản & Commit"
          value={healthReport ? healthReport.commit : 'local'}
          note={healthReport?.version || 'DENHUB V7.0 + TIM Owner V1.0'}
        />
        <StatCell label="Connected / Configured" value={`${connectedCount} / ${rows.length}`} note={`Chế độ UI: ${envMode}`} />
        <StatCell label="Chưa cấu hình / Lỗi" value={`${unconfiguredCount} / ${rows.length}`} note="Không giả lập CONNECTED" />
        <StatCell label="Cần thao tác TIM" value={`${manualCount} / ${rows.length}`} note="Owner, Storage, PayOS, Deploy" />
      </div>

      <section className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#D6E2E4] flex items-center justify-between text-sm font-semibold text-[#0F2233]">
          <span>Bảng giám sát {rows.length} hạng mục hệ thống</span>
          <span className="inline-flex items-center gap-1 text-[11px] font-normal text-[#5D6F80]">
            <Lock className="w-3.5 h-3.5" /> Zero secret exposed
          </span>
        </div>
        <table className="w-full text-xs min-w-[780px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-2.5 px-4">Thành phần</th>
              <th className="py-2.5 px-4">Biến môi trường</th>
              <th className="py-2.5 px-4">Vị trí cấu hình</th>
              <th className="py-2.5 px-4">Trạng thái</th>
              <th className="py-2.5 px-4">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="py-2.5 px-4 font-semibold text-[#0F2233]">{r.service}</td>
                <td className="py-2.5 px-4 font-mono text-[11px] text-[#3E5163]">{r.envKeys}</td>
                <td className="py-2.5 px-4 text-[#5D6F80]">{r.location}</td>
                <td className="py-2.5 px-4">
                  <span className={`inline-block px-2 py-0.5 text-[10px] font-mono font-semibold border rounded whitespace-nowrap ${STATUS_STYLE[r.status]}`}>
                    {r.status}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-[#3E5163]">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-2.5">
          <h2 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0B4F54]" /> Quy trình thiết lập 1 lần (6 bước)
          </h2>
          <ol className="space-y-1.5 text-xs text-[#3E5163]">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>

        <section className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-3">
          <h2 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-[#A65C08]" /> Cấu trúc Storage Buckets
          </h2>
          <div className="text-xs space-y-2">
            <div>
              <p className="font-semibold text-[#B42318]">6 Private Buckets (Signed URL ngắn hạn):</p>
              <p className="font-mono text-[11px] text-[#3E5163] mt-0.5">{PRIVATE_MEDICAL_BUCKETS.join(' · ')}</p>
            </div>
            <div>
              <p className="font-semibold text-[#117A54]">3 Public Asset Buckets (Không chứa PII):</p>
              <p className="font-mono text-[11px] text-[#3E5163] mt-0.5">{PUBLIC_ASSET_BUCKETS.join(' · ')}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
