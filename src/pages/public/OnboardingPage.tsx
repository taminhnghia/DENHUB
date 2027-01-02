import React, { useState } from 'react';
import { z } from 'zod';
import { ShieldCheck, CheckCircle2, AlertCircle, UserPlus, LogIn, KeyRound } from 'lucide-react';
import { useDenhub } from '../../services/store';
import { validateRegistrationRole } from '../../services/productionContracts';
import {
  isSupabaseAuthConfigured,
  getInMemoryAuthSession,
  signUpWithSupabase,
  signInWithSupabase,
  signOutFromSupabase,
  requestPasswordReset,
  submitOnboardingApplication,
  refreshSupabaseSession,
  listSupabaseMfaFactors,
  enrollSupabaseMfaTotp,
  verifySupabaseMfaTotp,
  unenrollSupabaseMfaFactor,
  type MfaFactor,
} from '../../services/supabaseAuth';
import { Button, SectionHeading } from '../../components/ui/Primitives';
import type { RoleId } from '../../types/denhub';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Vui lòng nhập họ tên hoặc tên đơn vị (tối thiểu 2 ký tự).'),
  email: z.string().email('Email không hợp lệ.'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự.'),
  role: z.string(),
  organizationName: z.string().optional(),
  licenseRef: z.string().optional(),
});

const ROLE_OPTIONS: { id: RoleId; label: string; verifyNote: string }[] = [
  { id: 'patient', label: 'Khách hàng / Bệnh nhân', verifyNote: 'Kích hoạt sau khi xác minh email.' },
  { id: 'dentist', label: 'Bác sĩ nha khoa', verifyNote: 'Cần xác minh chứng chỉ hành nghề trước khi truy cập EHR.' },
  { id: 'clinic_owner', label: 'Phòng khám / Chuỗi', verifyNote: 'Cần xác minh pháp nhân và giấy phép hoạt động.' },
  { id: 'supplier', label: 'Nhà cung cấp vật tư', verifyNote: 'Cần duyệt hồ sơ đối tác B2B trước khi đăng bán.' },
  { id: 'lab_manager', label: 'Labo nha khoa', verifyNote: 'Chỉ nhận mã bệnh nhân nội bộ (BN-*), không đọc bệnh án.' },
  { id: 'instructor', label: 'Đơn vị đào tạo (Academy)', verifyNote: 'Cần duyệt hồ sơ giảng viên/đơn vị trước khi xuất bản.' },
];

type AuthTab = 'register' | 'signin' | 'reset';

export const OnboardingPage: React.FC = () => {
  const { envMode, locale, navigate, pushToast } = useDenhub();
  const [tab, setTab] = useState<AuthTab>('register');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<RoleId>('patient');
  const [organizationName, setOrganizationName] = useState('');
  const [licenseRef, setLicenseRef] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [sessionEmail, setSessionEmail] = useState<string | null>(() => getInMemoryAuthSession().user?.email || null);
  const [mfaFactors, setMfaFactors] = useState<MfaFactor[]>([]);
  const [mfaEnrollData, setMfaEnrollData] = useState<{ factorId: string; qrCode?: string; secret?: string } | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [submittedState, setSubmittedState] = useState<null | { email: string; role: string; requiresVerification: boolean; live: boolean }>(null);
  const supabaseReady = isSupabaseAuthConfigured();

  const selectedMeta = ROLE_OPTIONS.find((r) => r.id === role) || ROLE_OPTIONS[0];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const roleCheck = validateRegistrationRole(role);
    if (!roleCheck.allowed) {
      setErrorMsg(roleCheck.reason || 'Vai trò không được phép tự đăng ký.');
      return;
    }
    const parsed = registerSchema.safeParse({
      fullName,
      email,
      password,
      role,
      organizationName,
      licenseRef,
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Thông tin đăng ký chưa hợp lệ.');
      return;
    }
    if (supabaseReady) {
      setBusy(true);
      const res = await signUpWithSupabase(parsed.data.email, parsed.data.password, parsed.data.fullName, locale);
      if (!res.ok) {
        setBusy(false);
        setErrorMsg(res.error || 'Đăng ký Supabase thất bại.');
        return;
      }
      const appRes = await submitOnboardingApplication({
        userId: res.user?.id || null,
        email: parsed.data.email,
        fullName: parsed.data.fullName,
        requestedRole: parsed.data.role,
        organizationName: parsed.data.organizationName,
        licenseRef: parsed.data.licenseRef,
      });
      setBusy(false);
      setSessionEmail(res.requiresEmailVerification ? null : res.user?.email || null);
      setSubmittedState({
        email: parsed.data.email,
        role: selectedMeta.label,
        requiresVerification: roleCheck.requiresVerification || Boolean(res.requiresEmailVerification),
        live: true,
      });
      if (!appRes.ok) {
        pushToast('Đã đăng ký Supabase Auth nhưng chưa ghi được onboarding_applications — kiểm tra RLS hoặc xác minh email trước.', 'info');
      } else {
        pushToast('Đã gửi yêu cầu đăng ký và lưu hồ sơ xác minh trên Supabase.', 'ok');
      }
      return;
    }
    if (envMode === 'PRODUCTION') {
      setErrorMsg('Chưa cấu hình VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Không thể tạo tài khoản khi thiếu cấu hình PRODUCTION.');
      return;
    }
    setSubmittedState({ email: parsed.data.email, role: selectedMeta.label, requiresVerification: roleCheck.requiresVerification, live: false });
    pushToast('Đã mô phỏng gửi email xác minh (DEMO — chưa gửi email thật).', 'info');
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.includes('@') || password.length < 6) {
      setErrorMsg('Vui lòng nhập email hợp lệ và mật khẩu tối thiểu 6 ký tự.');
      return;
    }
    if (supabaseReady) {
      setBusy(true);
      const res = await signInWithSupabase(email, password);
      setBusy(false);
      if (!res.ok) {
        setErrorMsg(res.error || 'Đăng nhập thất bại.');
        return;
      }
      setSessionEmail(res.user?.email || email);
      pushToast('Đăng nhập Supabase Auth thành công.', 'ok');
      return;
    }
    if (envMode === 'PRODUCTION') {
      setErrorMsg('Cần cấu hình VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY trước khi đăng nhập trong chế độ PRODUCTION.');
      return;
    }
    pushToast('Đăng nhập DEMO thành công (chưa kết nối Supabase Auth).', 'ok');
    navigate(role === 'patient' ? '/account' : '/workspace/clinic');
  };

  const handleSignOut = async () => {
    await signOutFromSupabase();
    setSessionEmail(null);
    setMfaFactors([]);
    setMfaEnrollData(null);
    setMfaCode('');
    pushToast('Đã đăng xuất và xóa phiên trong bộ nhớ.', 'info');
  };

  const handleRefreshSession = async () => {
    const res = await refreshSupabaseSession();
    if (!res.ok) {
      pushToast(res.error || 'Không thể làm mới phiên.', 'warn');
      return;
    }
    pushToast('Đã làm mới phiên xác thực trong bộ nhớ.', 'ok');
  };

  const handleLoadMfa = async () => {
    const res = await listSupabaseMfaFactors();
    if (!res.ok) {
      setErrorMsg(res.error || 'Không thể kiểm tra MFA.');
      return;
    }
    setMfaFactors(res.factors);
  };

  const handleEnrollMfa = async () => {
    setErrorMsg('');
    const res = await enrollSupabaseMfaTotp('DENHUB Authenticator');
    if (!res.ok || !res.factorId) {
      setErrorMsg(res.error || 'Không thể khởi tạo TOTP MFA.');
      return;
    }
    setMfaEnrollData({ factorId: res.factorId, qrCode: res.qrCode, secret: res.secret });
    pushToast('Đã tạo khóa TOTP. Nhập mã 6 số để hoàn tất kích hoạt MFA.', 'info');
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaEnrollData) return;
    setErrorMsg('');
    const res = await verifySupabaseMfaTotp(mfaEnrollData.factorId, mfaCode);
    if (!res.ok) {
      setErrorMsg(res.error || 'Xác minh mã TOTP thất bại.');
      return;
    }
    setMfaEnrollData(null);
    setMfaCode('');
    pushToast('Đã kích hoạt xác thực hai lớp MFA (TOTP).', 'ok');
    await handleLoadMfa();
  };

  const handleUnenrollMfa = async (factorId: string) => {
    const res = await unenrollSupabaseMfaFactor(factorId);
    if (!res.ok) {
      setErrorMsg(res.error || 'Không thể gỡ yếu tố MFA.');
      return;
    }
    pushToast('Đã gỡ yếu tố MFA.', 'info');
    await handleLoadMfa();
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.includes('@')) {
      setErrorMsg('Vui lòng nhập email hợp lệ.');
      return;
    }
    if (supabaseReady) {
      setBusy(true);
      const res = await requestPasswordReset(email);
      setBusy(false);
      if (!res.ok) {
        setErrorMsg(res.error || 'Không thể gửi email đặt lại mật khẩu.');
        return;
      }
      pushToast('Đã gửi liên kết đặt lại mật khẩu qua Supabase Auth.', 'ok');
      return;
    }
    if (envMode === 'PRODUCTION') {
      setErrorMsg('Cần cấu hình Supabase Auth trước khi đặt lại mật khẩu.');
      return;
    }
    pushToast('Đã mô phỏng yêu cầu đặt lại mật khẩu (không gửi email thật trong DEMO).', 'info');
  };

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <SectionHeading
        title="Đăng ký & Xác thực tài khoản DENHUB"
        subtitle="Một hệ thống định danh duy nhất cho 6 nhóm đối tượng. Quyền Quản trị viên (Admin) tuyệt đối không cho phép tự đăng ký."
      />

      {sessionEmail && (
        <div className="bg-[#E9F7F1] border border-[#B7E4CF] rounded-md p-4 text-xs text-[#117A54] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>One ID (Supabase Auth · bộ nhớ JS): <strong>{sessionEmail}</strong></span>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="secondary" onClick={handleRefreshSession}>Làm mới phiên</Button>
              <Button size="sm" variant="secondary" onClick={handleLoadMfa}>Kiểm tra MFA</Button>
              <Button size="sm" variant="secondary" onClick={handleEnrollMfa}>Bật MFA (TOTP)</Button>
              <Button size="sm" variant="secondary" onClick={handleSignOut}>Đăng xuất</Button>
            </div>
          </div>

          {mfaFactors.length > 0 && (
            <div className="pt-2 border-t border-[#B7E4CF] space-y-1.5 text-[#0F2233]">
              <p className="font-semibold">Yếu tố MFA đang liên kết ({mfaFactors.length}):</p>
              {mfaFactors.map((f) => (
                <div key={f.id} className="flex items-center justify-between gap-2">
                  <span>{f.friendlyName} · {f.status}</span>
                  <button
                    type="button"
                    onClick={() => handleUnenrollMfa(f.id)}
                    className="text-[11px] font-medium text-[#B42318] hover:underline cursor-pointer"
                  >
                    Gỡ
                  </button>
                </div>
              ))}
            </div>
          )}

          {mfaEnrollData && (
            <form onSubmit={handleVerifyMfa} className="pt-3 border-t border-[#B7E4CF] space-y-2 text-[#0F2233]">
              <p className="font-semibold">Xác minh khóa TOTP trong ứng dụng Authenticator:</p>
              {mfaEnrollData.secret && (
                <p className="font-mono text-[11px] bg-white border border-[#D6E2E4] rounded px-2.5 py-1.5 break-all">
                  {mfaEnrollData.secret}
                </p>
              )}
              <div className="flex items-center gap-2">
                <input
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="Mã 6 chữ số"
                  maxLength={6}
                  className="h-8 px-2.5 bg-white border border-[#D6E2E4] rounded font-mono text-xs w-36"
                />
                <Button type="submit" size="sm">Xác minh MFA</Button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="bg-[#FFF8EB] border border-[#F2D399] rounded-md p-3.5 text-xs text-[#7A4404] flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <strong>
            Trạng thái kết nối Supabase Auth: {supabaseReady ? 'ĐÃ CẤU HÌNH (Live REST)' : `${envMode} (chưa nối VITE_SUPABASE_URL)`}.
          </strong>{' '}
          Các biểu mẫu đã áp dụng Zod validation, chặn tự đăng ký Admin, không lưu access token vào localStorage và yêu cầu xác minh chuyên môn đối với bác sĩ/cơ sở y tế.
        </div>
      </div>

      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
        <div className="grid grid-cols-3 border-b border-[#D6E2E4] bg-[#F7FAFA] text-xs font-medium">
          <button
            onClick={() => { setTab('register'); setErrorMsg(''); setSubmittedState(null); }}
            className={`py-3 flex items-center justify-center gap-1.5 cursor-pointer border-b-2 ${tab === 'register' ? 'border-[#0B4F54] text-[#0B4F54] bg-white' : 'border-transparent text-[#5D6F80]'}`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Đăng ký tài khoản
          </button>
          <button
            onClick={() => { setTab('signin'); setErrorMsg(''); setSubmittedState(null); }}
            className={`py-3 flex items-center justify-center gap-1.5 cursor-pointer border-b-2 ${tab === 'signin' ? 'border-[#0B4F54] text-[#0B4F54] bg-white' : 'border-transparent text-[#5D6F80]'}`}
          >
            <LogIn className="w-3.5 h-3.5" /> Đăng nhập
          </button>
          <button
            onClick={() => { setTab('reset'); setErrorMsg(''); setSubmittedState(null); }}
            className={`py-3 flex items-center justify-center gap-1.5 cursor-pointer border-b-2 ${tab === 'reset' ? 'border-[#0B4F54] text-[#0B4F54] bg-white' : 'border-transparent text-[#5D6F80]'}`}
          >
            <KeyRound className="w-3.5 h-3.5" /> Quên mật khẩu
          </button>
        </div>

        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 px-3 py-2 text-xs bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] rounded-md">
              {errorMsg}
            </div>
          )}

          {submittedState ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#117A54] mx-auto" />
              <h2 className="text-base font-bold text-[#0F2233]">
                Đã ghi nhận hồ sơ đăng ký ({submittedState.live ? 'Supabase Auth' : 'DEMO'})
              </h2>
              <p className="text-xs text-[#3E5163] max-w-md mx-auto">
                Email: <span className="font-mono font-medium">{submittedState.email}</span> · Nhóm: <strong>{submittedState.role}</strong>.
                {submittedState.requiresVerification
                  ? ' Tài khoản đang ở trạng thái chờ xác minh chuyên môn (pending_verification) — chưa được cấp quyền xem hồ sơ bệnh nhân.'
                  : submittedState.live
                    ? ' Vui lòng kiểm tra email để hoàn tất xác minh qua Supabase Auth.'
                    : ' Chờ xác minh email qua Supabase Auth khi kết nối dịch vụ thật.'}
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <Button size="sm" onClick={() => setSubmittedState(null)}>Đăng ký hồ sơ khác</Button>
                <Button size="sm" variant="secondary" onClick={() => navigate('/')}>Về trang chủ</Button>
              </div>
            </div>
          ) : tab === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-[#0F2233] mb-1.5">Nhóm đối tượng đăng ký</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setRole(opt.id)}
                      className={`p-3 rounded-md border text-left cursor-pointer ${role === opt.id ? 'border-[#0B4F54] bg-[#EFF7F6]' : 'border-[#D6E2E4] bg-white hover:border-[#0B4F54]'}`}
                    >
                      <p className="font-semibold text-[#0F2233]">{opt.label}</p>
                      <p className="text-[11px] text-[#5D6F80] mt-0.5 leading-snug">{opt.verifyNote}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#0F2233] mb-1">Họ tên / Người đại diện *</label>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md" placeholder="Nguyễn Văn A" />
                </div>
                <div>
                  <label className="block font-medium text-[#0F2233] mb-1">Email *</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md" placeholder="email@domain.example" />
                </div>
                <div>
                  <label className="block font-medium text-[#0F2233] mb-1">Mật khẩu (tối thiểu 8 ký tự) *</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md" />
                </div>
                {role !== 'patient' && (
                  <div>
                    <label className="block font-medium text-[#0F2233] mb-1">Tên tổ chức / Phòng khám / Đơn vị</label>
                    <input value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md" placeholder="VD: Nha khoa ABC" />
                  </div>
                )}
              </div>

              {role !== 'patient' && (
                <div>
                  <label className="block font-medium text-[#0F2233] mb-1">Mã chứng chỉ / Giấy phép (tải bản scan qua private bucket sau khi xác thực)</label>
                  <input value={licenseRef} onChange={(e) => setLicenseRef(e.target.value)} className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md" placeholder="Số tham chiếu (không dùng dữ liệu thật trong DEMO)" />
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFF7F6]">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#5D6F80]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0B4F54]" /> Quyền Admin hệ thống chỉ cấp nội bộ, không thể tự đăng ký.
                </span>
                <Button type="submit" size="sm" disabled={busy}>
                  {busy ? 'Đang gửi...' : 'Tạo tài khoản & gửi xác minh'}
                </Button>
              </div>
            </form>
          ) : tab === 'signin' ? (
            <form onSubmit={handleSignIn} className="max-w-sm space-y-4 text-xs">
              <div>
                <label className="block font-medium text-[#0F2233] mb-1">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md" placeholder="you@domain.example" />
              </div>
              <div>
                <label className="block font-medium text-[#0F2233] mb-1">Mật khẩu</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md" />
              </div>
              <Button type="submit" size="sm" className="w-full" disabled={busy}>
                {busy ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="max-w-sm space-y-4 text-xs">
              <div>
                <label className="block font-medium text-[#0F2233] mb-1">Email đã đăng ký</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md" placeholder="you@domain.example" />
              </div>
              <Button type="submit" size="sm" className="w-full" disabled={busy}>
                {busy ? 'Đang gửi...' : 'Gửi liên kết đặt lại mật khẩu'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
