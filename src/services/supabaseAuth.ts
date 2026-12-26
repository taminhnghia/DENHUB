/**
 * DENHUB Supabase Auth REST Client (Dependency-Free, In-Memory Session)
 *
 * Security rules:
 * - Only uses public anon key (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
 * - NEVER reads or references SUPABASE_SERVICE_ROLE_KEY.
 * - Access tokens are kept strictly in JavaScript memory (never localStorage/sessionStorage).
 * - Role assignment is NEVER accepted from signup metadata — enforced strictly by PostgreSQL RLS/DB.
 */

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

let inMemoryAccessToken: string | null = null;
let inMemoryUser: SupabaseAuthUser | null = null;

function readSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey || url.includes('YOUR_') || anonKey.includes('YOUR_')) {
    return null;
  }
  if (!/^https:\/\//i.test(url)) {
    return null;
  }
  return { url, anonKey };
}

export function isSupabaseAuthConfigured(): boolean {
  return readSupabaseConfig() !== null;
}

export function getInMemoryAuthSession(): { user: SupabaseAuthUser | null; hasToken: boolean } {
  return { user: inMemoryUser, hasToken: Boolean(inMemoryAccessToken) };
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
    inMemoryAccessToken = data.access_token;
    inMemoryUser = {
      id: data.user?.id || '',
      email: data.user?.email || email,
      emailConfirmedAt: data.user?.email_confirmed_at || null,
    };
    return { ok: true, configured: true, user: inMemoryUser };
  } catch {
    return { ok: false, configured: true, error: 'Lỗi kết nối máy chủ xác thực.' };
  }
}

export async function signOutFromSupabase(): Promise<void> {
  const cfg = readSupabaseConfig();
  const token = inMemoryAccessToken;
  inMemoryAccessToken = null;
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
