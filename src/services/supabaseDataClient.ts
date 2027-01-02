/**
 * DENHUB V7.0 Fail-Closed Supabase REST Data Client
 *
 * Strictly enforces:
 * - No silent fallback to Demo data when disconnected or unconfigured.
 * - Uses only public VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY + in-memory Bearer token.
 * - Never references or exposes SUPABASE_SERVICE_ROLE_KEY.
 */
import { getInMemoryAccessToken, readPublicSupabaseConfig } from './supabaseAuth';

export interface SupabaseDataResult<T> {
  ok: boolean;
  data?: T;
  offlineOrUnavailable: boolean;
  status?: number;
  error?: string;
}

const ALLOWED_TABLES = new Set([
  'organizations',
  'branches',
  'practitioners',
  'appointments',
  'cms_contents',
  'promotions',
  'push_subscriptions',
  'patient_intake_gate',
  'onboarding_applications',
  'external_identity_links',
  'reviews',
  'notifications',
  'loyalty_transactions',
  'geo_directory_entries',
]);

export async function querySupabaseTable<T>(
  table: string,
  queryParams = 'select=*&limit=100',
): Promise<SupabaseDataResult<T[]>> {
  if (!ALLOWED_TABLES.has(table)) {
    return {
      ok: false,
      offlineOrUnavailable: false,
      error: `Bảng không nằm trong danh sách cho phép truy vấn trực tiếp (${table}).`,
    };
  }
  const cfg = readPublicSupabaseConfig();
  if (!cfg) {
    return {
      ok: false,
      offlineOrUnavailable: true,
      error: 'Chưa cấu hình kết nối Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Hệ thống không tự động chuyển sang dữ liệu Demo.',
    };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      offlineOrUnavailable: true,
      error: 'Thiết bị đang ngoại tuyến. Không thể tải dữ liệu trực tiếp từ Supabase.',
    };
  }
  const token = getInMemoryAccessToken();
  const headers: Record<string, string> = {
    apikey: cfg.anonKey,
    Accept: 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/${encodeURIComponent(table)}?${queryParams}`, {
      method: 'GET',
      headers,
    });
    if (!res.ok) {
      return {
        ok: false,
        offlineOrUnavailable: res.status >= 500,
        status: res.status,
        error: res.status === 401 || res.status === 403
          ? 'Truy cập bị từ chối bởi chính sách bảo mật RLS hoặc phiên đăng nhập hết hạn.'
          : `Máy chủ Supabase trả về lỗi (${res.status}).`,
      };
    }
    const json = (await res.json()) as T[];
    return { ok: true, data: Array.isArray(json) ? json : [], offlineOrUnavailable: false, status: res.status };
  } catch {
    return {
      ok: false,
      offlineOrUnavailable: true,
      error: 'Mất kết nối tới Supabase. Không tự động chuyển sang dữ liệu Demo.',
    };
  }
}

export async function insertSupabaseRow(
  table: string,
  row: Record<string, unknown>,
): Promise<SupabaseDataResult<null>> {
  if (!ALLOWED_TABLES.has(table)) {
    return { ok: false, offlineOrUnavailable: false, error: `Bảng không hợp lệ (${table}).` };
  }
  const cfg = readPublicSupabaseConfig();
  if (!cfg) {
    return {
      ok: false,
      offlineOrUnavailable: true,
      error: 'Chưa cấu hình kết nối Supabase. Không lưu giả sang dữ liệu Demo.',
    };
  }
  const token = getInMemoryAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: cfg.anonKey,
    Prefer: 'return=minimal',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${encodeURIComponent(table)}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(row),
    });
    if (!res.ok) {
      return {
        ok: false,
        offlineOrUnavailable: res.status >= 500,
        status: res.status,
        error: `Không thể ghi dữ liệu vào ${table} (HTTP ${res.status}).`,
      };
    }
    return { ok: true, data: null, offlineOrUnavailable: false, status: res.status };
  } catch {
    return {
      ok: false,
      offlineOrUnavailable: true,
      error: 'Mất kết nối tới Supabase khi ghi dữ liệu. Không tự động lưu vào Demo.',
    };
  }
}

export async function checkRealPatientIntakeGate(): Promise<{
  allowed: boolean;
  locked: boolean;
  reason: string;
}> {
  const res = await querySupabaseTable<{
    allow_real_patient_intake: boolean;
    lock_reason: string;
  }>('patient_intake_gate', 'select=allow_real_patient_intake,lock_reason&id=eq.global&limit=1');

  // Fail-closed: always LOCK real patient intake when unconfigured, offline, or flag is false
  if (!res.ok || !res.data || res.data.length === 0) {
    return {
      allowed: false,
      locked: true,
      reason: 'Đang khóa tiếp nhận hồ sơ bệnh nhân thật cho đến khi hoàn tất kiểm tra bảo mật, RLS và tuân thủ pháp lý.',
    };
  }
  const gate = res.data[0];
  return {
    allowed: gate.allow_real_patient_intake === true,
    locked: gate.allow_real_patient_intake !== true,
    reason: gate.lock_reason || 'Đang khóa tiếp nhận hồ sơ bệnh nhân thật.',
  };
}
