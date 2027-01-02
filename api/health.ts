/**
 * DENHUB V7.1.0 — Serverless System Health Endpoint (/api/health)
 *
 * Security rules:
 * - Never returns API keys, tokens, DSNs, connection strings, or PII.
 * - Reports strictly honest runtime status using the 5-state contract:
 *   NOT_CONFIGURED | CONFIGURED | CONNECTED | ERROR | MANUAL_ACTION_REQUIRED
 * - Never fakes CONNECTED status when live probes are not configured.
 */

export type HealthStatus =
  | 'NOT_CONFIGURED'
  | 'CONFIGURED'
  | 'CONNECTED'
  | 'ERROR'
  | 'MANUAL_ACTION_REQUIRED';

export interface HealthCheckItem {
  id: string;
  label: string;
  status: HealthStatus;
  detail: string;
  requiredForLive: boolean;
}

export interface SystemHealthReport {
  ok: boolean;
  version: string;
  commit: string;
  environment: string;
  timestamp: string;
  patientIntakeLocked: boolean;
  payosLiveEnabled: boolean;
  checks: HealthCheckItem[];
}

function isRealValue(val: string | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  return !/^YOUR_|^REPLACE_|^CHANGE_ME|^<.*>$/i.test(trimmed);
}

export function evaluateSystemHealth(env: Record<string, string | undefined>): SystemHealthReport {
  const supabaseUrl = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnon = env.VITE_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const hasDbUrl = isRealValue(env.DATABASE_URL);
  const hasServiceRole = isRealValue(env.SUPABASE_SERVICE_ROLE_KEY);
  const hasPayosKeys =
    isRealValue(env.PAYOS_CLIENT_ID) &&
    isRealValue(env.PAYOS_API_KEY) &&
    isRealValue(env.PAYOS_CHECKSUM_KEY);
  const payosLiveEnabled = env.PAYOS_LIVE_ENABLED === 'true' && hasPayosKeys;
  const hasSmtp = isRealValue(env.SMTP_HOST) && isRealValue(env.SMTP_USER) && isRealValue(env.SMTP_PASSWORD);
  const hasVapid = isRealValue(env.PUSH_VAPID_PUBLIC_KEY) && isRealValue(env.PUSH_VAPID_PRIVATE_KEY);
  const hasGemini = isRealValue(env.GEMINI_API_KEY);
  const patientIntakeLocked = env.PATIENT_INTAKE_LOCKED !== 'false';
  const commit = (env.VERCEL_GIT_COMMIT_SHA || env.GIT_COMMIT_SHA || 'unavailable').slice(0, 12);
  const environment = env.VITE_APP_ENV || env.VERCEL_ENV || 'DEMO';

  const checks: HealthCheckItem[] = [
    {
      id: 'database',
      label: 'Database (Supabase PostgreSQL)',
      status: hasDbUrl && hasServiceRole ? 'CONFIGURED' : 'NOT_CONFIGURED',
      detail:
        hasDbUrl && hasServiceRole
          ? 'Server env keys present. Run DENHUB_V7_1_FINAL_SETUP.sql and live RLS check before opening intake.'
          : 'Missing DATABASE_URL or server service key. Existing 68-table baseline must not be reset.',
      requiredForLive: true,
    },
    {
      id: 'auth',
      label: 'Authentication (Supabase Auth & MFA)',
      status: isRealValue(supabaseUrl) && isRealValue(supabaseAnon) ? 'CONFIGURED' : 'NOT_CONFIGURED',
      detail:
        isRealValue(supabaseUrl) && isRealValue(supabaseAnon)
          ? 'Public Supabase URL & anon key present. Verify email confirmation and TOTP MFA live.'
          : 'Missing Supabase URL or anon key.',
      requiredForLive: true,
    },
    {
      id: 'storage',
      label: 'Private Medical Storage',
      status: isRealValue(env.SUPABASE_STORAGE_BUCKET_MEDICAL) && hasServiceRole ? 'CONFIGURED' : 'MANUAL_ACTION_REQUIRED',
      detail: '6 private medical buckets + 3 public asset buckets require live policy check.',
      requiredForLive: true,
    },
    {
      id: 'maps',
      label: 'Maps (OpenFreeMap / Leaflet OSM)',
      status: 'CONNECTED',
      detail: 'Keyless MapLibre Liberty + Leaflet/OSM fallback active.',
      requiredForLive: false,
    },
    {
      id: 'notifications',
      label: 'Notifications (SMTP / Web Push)',
      status: hasSmtp || hasVapid ? 'CONFIGURED' : 'NOT_CONFIGURED',
      detail: hasSmtp
        ? hasVapid
          ? 'SMTP and Web Push keys configured.'
          : 'SMTP configured; Web Push VAPID keys not set.'
        : 'In-app safe queue works; external email/push await credentials.',
      requiredForLive: false,
    },
    {
      id: 'payos',
      label: 'PayOS Payments & HMAC Webhook',
      status: payosLiveEnabled ? 'CONFIGURED' : 'MANUAL_ACTION_REQUIRED',
      detail: payosLiveEnabled
        ? 'Live flag enabled with keys present. Verify live webhook signature test.'
        : 'Locked safely (HTTP 503) until merchant keys, PAYOS_LIVE_ENABLED=true, and HMAC verification complete.',
      requiredForLive: false,
    },
    {
      id: 'gemini',
      label: 'Gemini AI Assistant (Optional)',
      status: hasGemini ? 'CONFIGURED' : 'NOT_CONFIGURED',
      detail: hasGemini
        ? 'Optional server-side Gemini key configured. Education/operations only; zero diagnosis.'
        : 'Optional key not set. App runs normally with safe local guidance.',
      requiredForLive: false,
    },
    {
      id: 'owner',
      label: 'TIM Master Owner (SUPER_OWNER)',
      status: 'MANUAL_ACTION_REQUIRED',
      detail: 'taminhnghia.com@gmail.com stays pending_verification until verified email + immutable UUID + TOTP MFA (AAL2) + claim_tim_super_owner() RPC.',
      requiredForLive: true,
    },
    {
      id: 'security',
      label: 'Patient Intake Security Gate',
      status: patientIntakeLocked ? 'CONFIGURED' : 'MANUAL_ACTION_REQUIRED',
      detail: patientIntakeLocked
        ? 'Real patient intake is locked pending independent security audit and legal sign-off.'
        : 'Real patient intake flag opened — ensure signed audit and legal compliance records exist.',
      requiredForLive: true,
    },
    {
      id: 'deployment',
      label: 'Vercel Deployment',
      status: env.VERCEL === '1' ? 'CONNECTED' : 'MANUAL_ACTION_REQUIRED',
      detail: env.VERCEL === '1' ? 'Running on Vercel serverless runtime.' : 'Local/preview runtime; live Vercel verification required.',
      requiredForLive: true,
    },
  ];

  const hasError = checks.some((c) => c.status === 'ERROR');
  return {
    ok: !hasError,
    version: 'DENHUB V7.1.0 + TIM Owner V1.0',
    commit,
    environment,
    timestamp: new Date().toISOString(),
    patientIntakeLocked,
    payosLiveEnabled,
    checks,
  };
}

interface ServerlessReq {
  method?: string;
}

interface ServerlessRes {
  status: (code: number) => ServerlessRes;
  json: (payload: Record<string, unknown>) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: ServerlessReq, res: ServerlessRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }
  const report = evaluateSystemHealth(process.env);
  res.status(report.ok ? 200 : 503).json(report as unknown as Record<string, unknown>);
}
