import React from 'react';
import { Lock, ShieldAlert, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import { useDenhub } from '../../services/store';
import { PRIVATE_MEDICAL_BUCKETS, PUBLIC_ASSET_BUCKETS } from '../../services/productionContracts';
import { isSupabaseAuthConfigured } from '../../services/supabaseAuth';
import { Button, SectionHeading, StatCell } from '../../components/ui/Primitives';

type SetupStatus = 'CONNECTED' | 'NOT CONFIGURED' | 'ERROR' | 'OPTIONAL' | 'VERIFICATION REQUIRED';

interface SetupRow {
  service: string;
  envKeys: string;
  status: SetupStatus;
  location: string;
  note: string;
}

const STATUS_STYLE: Record<SetupStatus, string> = {
  CONNECTED: 'bg-[#E9F7F1] text-[#117A54] border-[#B7E4CF]',
  'NOT CONFIGURED': 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
  ERROR: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
  OPTIONAL: 'bg-[#F7FAFA] text-[#5D6F80] border-[#D6E2E4]',
  'VERIFICATION REQUIRED': 'bg-[#FFF8EB] text-[#7A4404] border-[#F2D399]',
};

export const SystemSetupPage: React.FC = () => {
  const { activeAccount, envMode, navigate, pushToast } = useDenhub();
  const isAdmin = activeAccount.activeRole === 'platform_admin' || activeAccount.activeRole === 'super_admin';

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto my-20 bg-white border border-[#D6E2E4] rounded-md p-6 text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-[#B42318] mx-auto" />
        <h1 className="text-base font-bold text-[#0F2233]">Truy cập bị từ chối</h1>
        <p className="text-xs text-[#5D6F80]">
          Trang <code>/admin/system/setup</code> chỉ dành riêng cho vai trò <strong>Platform Admin</strong> hoặc <strong>Super Admin</strong>.
        </p>
        <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/clinic')}>Quay lại Workspace</Button>
      </div>
    );
  }

  const supabaseAuthReady = isSupabaseAuthConfigured();

  const rows: SetupRow[] = [
    {
      service: 'Database (Supabase PostgreSQL)',
      envKeys: 'DATABASE_URL, SUPABASE_SERVICE_ROLE_KEY',
      status: 'NOT CONFIGURED',
      location: 'supabase/DENHUB_PRODUCTION_SETUP.sql',
      note: 'Chạy 1 file SQL transaction duy nhất trên DB mới, sau đó kiểm thử âm tính RLS.',
    },
    {
      service: 'Authentication (Supabase Auth + MFA)',
      envKeys: 'VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY',
      status: supabaseAuthReady ? 'CONNECTED' : 'NOT CONFIGURED',
      location: 'Supabase Dashboard + Vercel Env',
      note: supabaseAuthReady
        ? 'Client REST đã nhận URL/anon key (phiên giữ trong bộ nhớ). Cần bật MFA & kiểm thử live.'
        : 'Tắt tài khoản demo trước khi mở thương mại.',
    },
    {
      service: 'Storage (6 Private + 3 Public Buckets)',
      envKeys: 'SUPABASE_STORAGE_BUCKET_MEDICAL, STORAGE_SIGNED_URL_TTL_SECONDS',
      status: 'NOT CONFIGURED',
      location: 'DENHUB_PRODUCTION_SETUP.sql + Supabase Storage',
      note: `${PRIVATE_MEDICAL_BUCKETS.length} private medical buckets khóa chặt theo org/patient UUID & Signed URL 60–300s.`,
    },
    {
      service: 'PostGIS Geospatial Extension',
      envKeys: 'DATABASE_URL (extension postgis)',
      status: 'NOT CONFIGURED',
      location: 'DENHUB_PRODUCTION_SETUP.sql',
      note: 'Dùng cho truy vấn bán kính phòng khám thật phía máy chủ.',
    },
    {
      service: 'PayOS Payment Gateway',
      envKeys: 'PAYOS_CLIENT_ID, PAYOS_API_KEY, PAYOS_CHECKSUM_KEY',
      status: 'NOT CONFIGURED',
      location: 'Vercel Server Env (Secret)',
      note: 'Bắt buộc xác minh HMAC trên backend; không giao dịch thật khi chưa duyệt.',
    },
    {
      service: 'SMTP / Email Templates',
      envKeys: 'SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM',
      status: 'NOT CONFIGURED',
      location: 'Mail provider + Vercel Server Env',
      note: '10 template đã lọc dữ liệu lâm sàng nhạy cảm.',
    },
    {
      service: 'Maps (OpenFreeMap / Leaflet OSM)',
      envKeys: 'MAP_STYLE_URL',
      status: 'CONNECTED',
      location: 'Default keyless provider',
      note: 'MapLibre Liberty + Leaflet/OSM dự phòng hoạt động ngay trong DEMO.',
    },
    {
      service: 'Optional AI (Gemini API)',
      envKeys: 'GEMINI_API_KEY',
      status: 'OPTIONAL',
      location: 'Server-side Secret',
      note: 'Hệ thống hoạt động đầy đủ khi không có AI. Không gửi hồ sơ bệnh nhân.',
    },
    {
      service: 'Domain & Vercel Deployment',
      envKeys: 'APP_URL, NEXT_PUBLIC_SITE_URL',
      status: 'VERIFICATION REQUIRED',
      location: 'https://denhub-iota.vercel.app/',
      note: 'Cần xác nhận live deploy, deep links và HTTP security headers từ Vercel.',
    },
    {
      service: 'Security & Legal Compliance',
      envKeys: 'SENTRY_DSN, WAF / Rate Limit',
      status: 'VERIFICATION REQUIRED',
      location: 'Independent audit & Legal review',
      note: 'Bắt buộc pentest độc lập và rà soát pháp lý dữ liệu cá nhân y tế.',
    },
    {
      service: 'Backup & Disaster Recovery',
      envKeys: 'Supabase automated PITR / pg_dump',
      status: 'NOT CONFIGURED',
      location: 'Supabase Pro / Ops Runbook',
      note: 'Thiết lập sao lưu định kỳ và diễn tập khôi phục.',
    },
  ];

  const connectedCount = rows.filter((r) => r.status === 'CONNECTED').length;
  const unconfiguredCount = rows.filter((r) => r.status === 'NOT CONFIGURED').length;
  const verifyOrOptionalCount = rows.filter((r) => r.status === 'VERIFICATION REQUIRED' || r.status === 'OPTIONAL').length;

  const steps = [
    'Bước 1: Mở dịch vụ (Supabase, PayOS, SMTP/Resend, Vercel).',
    'Bước 2: Lấy URL, anon key, connection string và merchant secret.',
    'Bước 3: Chạy supabase/DENHUB_PRODUCTION_SETUP.sql trong Supabase SQL Editor (DB mới).',
    'Bước 4: Import .env.vercel.import.example vào Vercel Env (điền secret ở chế độ Encrypted).',
    'Bước 5: Redeploy bản Preview và xác nhận bảng + RLS từ kết quả query cuối file SQL.',
    'Bước 6: Chạy kiểm thử kết nối, RLS âm tính, PayOS sandbox và ký duyệt Go Live.',
  ];

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Trình thiết lập hệ thống (/admin/system/setup)"
        subtitle="Chỉ dành cho Platform Admin. Không hiển thị hay trả bất kỳ giá trị secret nào về trình duyệt."
        action={
          <Button
            size="sm"
            variant="secondary"
            onClick={() => pushToast('Đã làm mới trạng thái cấu hình cục bộ (không gọi API ngoài).', 'info')}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Kiểm tra an toàn
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Chế độ vận hành" value={envMode} note="Tách biệt DEMO & PRODUCTION" />
        <StatCell label="Sẵn sàng kết nối" value={`${connectedCount} / ${rows.length}`} note={supabaseAuthReady ? 'OpenFreeMap + Supabase Auth' : 'OpenFreeMap mặc định'} />
        <StatCell label="Cần cấu hình" value={`${unconfiguredCount} / ${rows.length}`} note="Services Last phase" />
        <StatCell label="Chờ xác minh / Tùy chọn" value={`${verifyOrOptionalCount} / ${rows.length}`} note="Domain, Audit, AI" />
      </div>

      <section className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#D6E2E4] flex items-center justify-between text-sm font-semibold text-[#0F2233]">
          <span>Bảng trạng thái 11 thành phần Production</span>
          <span className="inline-flex items-center gap-1 text-[11px] font-normal text-[#5D6F80]">
            <Lock className="w-3.5 h-3.5" /> Zero secret exposed
          </span>
        </div>
        <table className="w-full text-xs min-w-[760px]">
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
              <tr key={r.service}>
                <td className="py-2.5 px-4 font-semibold text-[#0F2233]">{r.service}</td>
                <td className="py-2.5 px-4 font-mono text-[11px] text-[#3E5163]">{r.envKeys}</td>
                <td className="py-2.5 px-4 text-[#5D6F80]">{r.location}</td>
                <td className="py-2.5 px-4">
                  <span className={`inline-block px-2 py-0.5 text-[10px] font-mono font-semibold border rounded ${STATUS_STYLE[r.status]}`}>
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
            {steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </section>

        <section className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-3">
          <h2 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-[#A65C08]" /> Cấu trúc Storage Buckets (DENHUB_PRODUCTION_SETUP.sql)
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
