/**
 * DENHUB Supabase Auth REST Client (Dependency-Free, In-Memory Session)
 *
 * Security rules:
 * - Only uses public anon key (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
 * - NEVER reads or references SUPABASE_SERVICE_ROLE_KEY.
 * - Access tokens are kept strictly in JavaScript memory (never localStorage/sessionStorage).
 * - Role assignment is NEVER accepted from signup metadata — enforced strictly by PostgreSQL RLS/DB.
 */
import {
  isPrivateMedicalBucket,
  validateRegistrationRole,
  type StorageBucketName,
} from './productionContracts';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface SupabaseAuthUser {
  id: string;
  email: string;
  emailConfirmedAt?: string | null;
}

export interface SupabaseAuthResult {
  ok: boolean;
  configured: boolean;
  user?: SupabaseAuthUser;
  requiresEmailVerification?: boolean;
  error?: string;
}

export interface MfaFactor {
  id: string;
  friendlyName: string;
  factorType: 'totp';
  status: 'verified' | 'unverified';
}

let inMemoryAccessToken: string | null = null;
let inMemoryRefreshToken: string | null = null;
let inMemoryExpiresAt: number | null = null;
let inMemoryUser: SupabaseAuthUser | null = null;

export function readPublicSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env || {};
  const url = (env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey || url.includes('YOUR_') || anonKey.includes('YOUR_')) {
    return null;
  }
  if (!/^https:\/\//i.test(url)) {
    return null;
  }
  return { url, anonKey };
}

function readSupabaseConfig() {
  return readPublicSupabaseConfig();
}

export function getInMemoryAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function isSupabaseAuthConfigured(): boolean {
  return readSupabaseConfig() !== null;
}

export function getInMemoryAuthSession(): {
  user: SupabaseAuthUser | null;
  hasToken: boolean;
  expiresAt: number | null;
  canRefresh: boolean;
  aal: 'aal1' | 'aal2' | null;
} {
  return {
    user: inMemoryUser,
    hasToken: Boolean(inMemoryAccessToken),
    expiresAt: inMemoryExpiresAt,
    canRefresh: Boolean(inMemoryRefreshToken),
    aal: getInMemoryAuthAal(),
  };
}

/**
 * Decodes only the non-secret `aal` claim from the in-memory Supabase JWT for UI status display.
 * Security enforcement ALWAYS occurs server-side in PostgreSQL claim_tim_super_owner().
 */
export function getInMemoryAuthAal(): 'aal1' | 'aal2' | null {
  if (!inMemoryAccessToken) return null;
  try {
    const parts = inMemoryAccessToken.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const decoded = JSON.parse(globalThis.atob(padded)) as { aal?: string };
    return decoded.aal === 'aal2' ? 'aal2' : decoded.aal === 'aal1' ? 'aal1' : null;
  } catch {
    return null;
  }
}

function storeSessionTokens(data: Record<string, unknown>, fallbackEmail: string) {
  const token = typeof data.access_token === 'string' ? data.access_token : null;
  const refresh = typeof data.refresh_token === 'string' ? data.refresh_token : null;
  const expiresIn = typeof data.expires_in === 'number' ? data.expires_in : null;
  const rawUser = (data.user || data) as Record<string, unknown>;
  if (token) inMemoryAccessToken = token;
  if (refresh) inMemoryRefreshToken = refresh;
  if (expiresIn) inMemoryExpiresAt = Date.now() + expiresIn * 1000;
  if (typeof rawUser?.id === 'string') {
    inMemoryUser = {
      id: rawUser.id,
      email: typeof rawUser.email === 'string' ? rawUser.email : fallbackEmail,
      emailConfirmedAt: typeof rawUser.email_confirmed_at === 'string' ? rawUser.email_confirmed_at : null,
    };
  }
}

export async function signUpWithSupabase(
  email: string,
  password: string,
  fullName: string,
  locale = 'vi',
): Promise<SupabaseAuthResult> {
  const cfg = readSupabaseConfig();
  if (!cfg) {
    return { ok: false, configured: false, error: 'Chưa cấu hình VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.' };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
      },
      body: JSON.stringify({
        email: email.trim(),
        password,
        data: { full_name: fullName.trim(), locale }, // Never send admin/clinical roles!
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, configured: true, error: data.msg || data.error_description || 'Không thể đăng ký tài khoản.' };
    }
    const token = typeof data.access_token === 'string' ? data.access_token : null;
    const rawUser = data.user || data;
    const user: SupabaseAuthUser | undefined = rawUser?.id
      ? { id: rawUser.id, email: rawUser.email || email, emailConfirmedAt: rawUser.email_confirmed_at || null }
      : undefined;
    if (token && user) {
      inMemoryAccessToken = token;
      inMemoryUser = user;
    }
    return {
      ok: true,
      configured: true,
      user,
      requiresEmailVerification: !token,
    };
  } catch {
    return { ok: false, configured: true, error: 'Lỗi kết nối máy chủ xác thực.' };
  }
}

export async function signInWithSupabase(email: string, password: string): Promise<SupabaseAuthResult> {
  const cfg = readSupabaseConfig();
  if (!cfg) {
    return { ok: false, configured: false, error: 'Chưa cấu hình VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.' };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
      },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
      return { ok: false, configured: true, error: data.error_description || data.msg || 'Email hoặc mật khẩu không đúng.' };
    }
    storeSessionTokens(data, email);
    return { ok: true, configured: true, user: inMemoryUser || undefined };
  } catch {
    return { ok: false, configured: true, error: 'Lỗi kết nối máy chủ xác thực.' };
  }
}

export async function refreshSupabaseSession(): Promise<SupabaseAuthResult> {
  const cfg = readSupabaseConfig();
  if (!cfg || !inMemoryRefreshToken) {
    return { ok: false, configured: Boolean(cfg), error: 'Không có refresh token trong phiên hiện tại.' };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
      },
      body: JSON.stringify({ refresh_token: inMemoryRefreshToken }),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok || typeof data.access_token !== 'string') {
      return { ok: false, configured: true, error: 'Không thể làm mới phiên đăng nhập.' };
    }
    storeSessionTokens(data, inMemoryUser?.email || '');
    return { ok: true, configured: true, user: inMemoryUser || undefined };
  } catch {
    return { ok: false, configured: true, error: 'Mất kết nối khi làm mới phiên xác thực.' };
  }
}

export async function listSupabaseMfaFactors(): Promise<{ ok: boolean; factors: MfaFactor[]; error?: string }> {
  const cfg = readSupabaseConfig();
  if (!cfg || !inMemoryAccessToken) {
    return { ok: false, factors: [], error: 'Cần đăng nhập Supabase Auth để xem MFA.' };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      headers: { apikey: cfg.anonKey, Authorization: `Bearer ${inMemoryAccessToken}` },
    });
    const data = (await res.json().catch(() => ({}))) as { factors?: Array<{ id: string; friendly_name?: string; factor_type?: string; status?: string }> };
    if (!res.ok) return { ok: false, factors: [], error: 'Không thể tải danh sách yếu tố MFA.' };
    const factors: MfaFactor[] = (data.factors || [])
      .filter((f) => f.factor_type === 'totp')
      .map((f) => ({
        id: f.id,
        friendlyName: f.friendly_name || 'DENHUB TOTP',
        factorType: 'totp',
        status: f.status === 'verified' ? 'verified' : 'unverified',
      }));
    return { ok: true, factors };
  } catch {
    return { ok: false, factors: [], error: 'Lỗi kết nối khi kiểm tra MFA.' };
  }
}

export async function enrollSupabaseMfaTotp(friendlyName = 'DENHUB Authenticator'): Promise<{
  ok: boolean;
  factorId?: string;
  qrCode?: string;
  secret?: string;
  error?: string;
}> {
  const cfg = readSupabaseConfig();
  if (!cfg || !inMemoryAccessToken) {
    return { ok: false, error: 'Cần đăng nhập Supabase Auth trước khi bật MFA.' };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/factors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
        Authorization: `Bearer ${inMemoryAccessToken}`,
      },
      body: JSON.stringify({ factor_type: 'totp', friendly_name: friendlyName }),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; totp?: { qr_code?: string; secret?: string }; msg?: string };
    if (!res.ok || !data.id) {
      return { ok: false, error: data.msg || 'Không thể khởi tạo TOTP MFA.' };
    }
    return { ok: true, factorId: data.id, qrCode: data.totp?.qr_code, secret: data.totp?.secret };
  } catch {
    return { ok: false, error: 'Lỗi kết nối khi kích hoạt MFA.' };
  }
}

export async function verifySupabaseMfaTotp(
  factorId: string,
  code: string,
): Promise<{ ok: boolean; error?: string }> {
  const cfg = readSupabaseConfig();
  if (!cfg || !inMemoryAccessToken) {
    return { ok: false, error: 'Cần đăng nhập Supabase Auth trước khi xác minh mã MFA.' };
  }
  const cleanCode = code.trim();
  if (!/^\d{6}$/.test(cleanCode)) {
    return { ok: false, error: 'Mã xác thực TOTP phải gồm đúng 6 chữ số.' };
  }
  try {
    const chRes = await fetch(`${cfg.url}/auth/v1/factors/${encodeURIComponent(factorId)}/challenge`, {
      method: 'POST',
      headers: { apikey: cfg.anonKey, Authorization: `Bearer ${inMemoryAccessToken}` },
    });
    const chData = (await chRes.json().catch(() => ({}))) as { id?: string };
    if (!chRes.ok || !chData.id) {
      return { ok: false, error: 'Không thể tạo thử thách MFA.' };
    }
    const verRes = await fetch(`${cfg.url}/auth/v1/factors/${encodeURIComponent(factorId)}/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
        Authorization: `Bearer ${inMemoryAccessToken}`,
      },
      body: JSON.stringify({ challenge_id: chData.id, code: cleanCode }),
    });
    const verData = (await verRes.json().catch(() => ({}))) as Record<string, unknown>;
    if (!verRes.ok) {
      return { ok: false, error: 'Mã OTP không đúng hoặc đã hết hạn.' };
    }
    storeSessionTokens(verData, inMemoryUser?.email || '');
    return { ok: true };
  } catch {
    return { ok: false, error: 'Lỗi kết nối khi xác minh MFA.' };
  }
}

export async function unenrollSupabaseMfaFactor(factorId: string): Promise<{ ok: boolean; error?: string }> {
  const cfg = readSupabaseConfig();
  if (!cfg || !inMemoryAccessToken) {
    return { ok: false, error: 'Cần đăng nhập Supabase Auth.' };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/factors/${encodeURIComponent(factorId)}`, {
      method: 'DELETE',
      headers: { apikey: cfg.anonKey, Authorization: `Bearer ${inMemoryAccessToken}` },
    });
    if (!res.ok) return { ok: false, error: 'Không thể gỡ yếu tố MFA.' };
    return { ok: true };
  } catch {
    return { ok: false, error: 'Lỗi kết nối khi gỡ MFA.' };
  }
}

export async function signOutFromSupabase(): Promise<void> {
  const cfg = readSupabaseConfig();
  const token = inMemoryAccessToken;
  inMemoryAccessToken = null;
  inMemoryRefreshToken = null;
  inMemoryExpiresAt = null;
  inMemoryUser = null;
  if (!cfg || !token) return;
  try {
    await fetch(`${cfg.url}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    // Session already cleared from memory
  }
}

export async function requestPasswordReset(email: string): Promise<SupabaseAuthResult> {
  const cfg = readSupabaseConfig();
  if (!cfg) {
    return { ok: false, configured: false, error: 'Chưa cấu hình VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.' };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/recover`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
      },
      body: JSON.stringify({ email: email.trim() }),
    });
    if (!res.ok) {
      return { ok: false, configured: true, error: 'Không thể gửi yêu cầu đặt lại mật khẩu.' };
    }
    return { ok: true, configured: true };
  } catch {
    return { ok: false, configured: true, error: 'Lỗi kết nối máy chủ xác thực.' };
  }
}

export interface OnboardingApplicationInput {
  userId?: string | null;
  email: string;
  fullName: string;
  requestedRole: string;
  organizationName?: string;
  licenseRef?: string;
}

/**
 * Inserts a pending application into public.onboarding_applications.
 * Enforces anti-admin guard client-side AND relies on PostgreSQL RLS onboarding_insert_no_admin.
 */
export async function submitOnboardingApplication(
  input: OnboardingApplicationInput,
): Promise<{ ok: boolean; configured: boolean; error?: string }> {
  const roleCheck = validateRegistrationRole(input.requestedRole);
  if (!roleCheck.allowed) {
    return { ok: false, configured: isSupabaseAuthConfigured(), error: roleCheck.reason || 'Vai trò không hợp lệ.' };
  }
  const cfg = readSupabaseConfig();
  if (!cfg) {
    return { ok: false, configured: false, error: 'Chưa cấu hình VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.' };
  }
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: cfg.anonKey,
    Prefer: 'return=minimal',
  };
  if (inMemoryAccessToken) {
    headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  try {
    const res = await fetch(`${cfg.url}/rest/v1/onboarding_applications`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        user_id: input.userId || null,
        email: input.email.trim(),
        full_name: input.fullName.trim(),
        requested_role: input.requestedRole,
        organization_name: input.organizationName?.trim() || null,
        license_ref: input.licenseRef?.trim() || null,
        verification_status: roleCheck.requiresVerification ? 'pending_verification' : 'pending_email',
      }),
    });
    if (!res.ok) {
      return { ok: false, configured: true, error: 'Không thể lưu hồ sơ chờ xác minh vào cơ sở dữ liệu.' };
    }
    return { ok: true, configured: true };
  } catch {
    return { ok: false, configured: true, error: 'Lỗi kết nối cơ sở dữ liệu khi lưu hồ sơ xác minh.' };
  }
}

/**
 * Builds canonical object path matching public.can_access_medical_object(bucket, name):
 *   {org_uuid}/{patient_or_scope_uuid}/{safe_filename}
 */
export function buildMedicalStorageObjectPath(
  orgId: string,
  scopeId: string,
  fileName: string,
): { ok: boolean; path?: string; error?: string } {
  if (!UUID_RE.test(orgId) || !UUID_RE.test(scopeId)) {
    return { ok: false, error: 'Đường dẫn hồ sơ y tế bắt buộc dùng UUID hợp lệ cho tổ chức và phạm vi.' };
  }
  const baseName = fileName.replace(/\\/g, '/').split('/').pop() || '';
  const sanitized = baseName.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.{2,}/g, '.');
  if (!sanitized || sanitized === '.' || sanitized.startsWith('.')) {
    return { ok: false, error: 'Tên tệp không hợp lệ.' };
  }
  return { ok: true, path: `${orgId.toLowerCase()}/${scopeId.toLowerCase()}/${sanitized}` };
}

/**
 * Requests a short-lived signed URL (60–300s) for a private medical bucket object.
 * Requires an active in-memory authenticated session; never uses service_role key.
 */
export async function requestPrivateMedicalSignedUrl(
  bucket: StorageBucketName,
  objectPath: string,
  expiresInSeconds = 300,
): Promise<{ ok: boolean; signedUrl?: string; error?: string }> {
  if (!isPrivateMedicalBucket(bucket)) {
    return { ok: false, error: 'Chỉ áp dụng signed URL cho 6 private medical buckets.' };
  }
  const parts = objectPath.split('/');
  if (parts.length !== 3 || !UUID_RE.test(parts[0]) || !UUID_RE.test(parts[1]) || parts[2].includes('..')) {
    return { ok: false, error: 'Đường dẫn đối tượng không tuân thủ quy ước {org_uuid}/{scope_uuid}/{file}.' };
  }
  const cfg = readSupabaseConfig();
  if (!cfg || !inMemoryAccessToken) {
    return { ok: false, error: 'Yêu cầu phiên xác thực Supabase hợp lệ trước khi tạo signed URL.' };
  }
  const ttl = Math.min(300, Math.max(60, Math.round(expiresInSeconds)));
  try {
    const encodedPath = parts.map((p) => encodeURIComponent(p)).join('/');
    const res = await fetch(`${cfg.url}/storage/v1/object/sign/${encodeURIComponent(bucket)}/${encodedPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
        Authorization: `Bearer ${inMemoryAccessToken}`,
      },
      body: JSON.stringify({ expiresIn: ttl }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || typeof data.signedURL !== 'string') {
      return { ok: false, error: 'Không có quyền hoặc không tìm thấy tệp trong private bucket.' };
    }
    return { ok: true, signedUrl: `${cfg.url}/storage/v1${data.signedURL}` };
  } catch {
    return { ok: false, error: 'Lỗi kết nối Storage khi yêu cầu signed URL.' };
  }
}

/**
 * Invokes PostgreSQL RPC public.claim_tim_super_owner() using the active in-memory session.
 * Server enforces: auth.uid() UUID, confirmed email === taminhnghia.com@gmail.com, immutable binding, and AAL2 MFA.
 */
export async function claimTimSuperOwnerRpc(): Promise<{
  ok: boolean;
  status?: string;
  userId?: string;
  aal?: string;
  error?: string;
}> {
  const cfg = readSupabaseConfig();
  if (!cfg || !inMemoryAccessToken || !inMemoryUser?.id) {
    return { ok: false, error: 'Cần đăng nhập Supabase Auth bằng tài khoản chủ sở hữu đã xác minh trước khi kích hoạt.' };
  }
  if (!inMemoryUser.emailConfirmedAt) {
    return { ok: false, error: 'Email chưa được xác minh (email_confirmed_at trống).' };
  }
  if (getInMemoryAuthAal() !== 'aal2') {
    return { ok: false, error: 'Bắt buộc xác minh TOTP MFA (AAL2) trước khi liên kết SUPER_OWNER.' };
  }
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/claim_tim_super_owner`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
        Authorization: `Bearer ${inMemoryAccessToken}`,
      },
      body: JSON.stringify({}),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      status?: string;
      user_id?: string;
      aal?: string;
      error?: string;
      message?: string;
    };
    if (!res.ok || data.ok !== true) {
      return {
        ok: false,
        error: data.error || data.message || 'Máy chủ từ chối kích hoạt SUPER_OWNER.',
      };
    }
    return {
      ok: true,
      status: data.status || 'verified_active',
      userId: data.user_id || inMemoryUser.id,
      aal: data.aal || 'aal2',
    };
  } catch {
    return { ok: false, error: 'Lỗi kết nối Supabase RPC khi kích hoạt SUPER_OWNER.' };
  }
}

