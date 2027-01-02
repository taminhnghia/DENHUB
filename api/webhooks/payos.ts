import crypto from 'node:crypto';

/**
 * DENHUB V7.0 — Server-Side PayOS Webhook Handler (Vercel Serverless Function)
 *
 * Security rules:
 * - Lives strictly server-side under /api/webhooks/payos.ts.
 * - Fails closed (HTTP 503) unless PAYOS_LIVE_ENABLED === 'true' AND PAYOS_CHECKSUM_KEY is configured.
 * - Verifies HMAC-SHA256 signature using crypto.timingSafeEqual against alphabetically sorted data keys.
 * - Never exposes secrets or logs raw card/patient PII.
 */

interface PayosWebhookBody {
  code?: string;
  desc?: string;
  data?: Record<string, string | number | boolean | null | undefined>;
  signature?: string;
}

interface ServerlessReq {
  method?: string;
  body?: PayosWebhookBody;
}

interface ServerlessRes {
  status: (code: number) => ServerlessRes;
  json: (payload: Record<string, unknown>) => void;
  setHeader: (name: string, value: string) => void;
}

export function computePayosHmacSignature(
  data: Record<string, string | number | boolean | null | undefined>,
  checksumKey: string,
): string {
  const canonical = Object.keys(data)
    .sort()
    .map((key) => `${key}=${data[key] ?? ''}`)
    .join('&');
  return crypto.createHmac('sha256', checksumKey).update(canonical, 'utf8').digest('hex');
}

export function verifyPayosSignatureTimingSafe(
  data: Record<string, string | number | boolean | null | undefined>,
  receivedSignature: string,
  checksumKey: string,
): boolean {
  if (!receivedSignature || !/^[0-9a-f]{64}$/i.test(receivedSignature)) {
    return false;
  }
  const expected = computePayosHmacSignature(data, checksumKey);
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(receivedSignature.toLowerCase(), 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req: ServerlessReq, res: ServerlessRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const liveEnabled = process.env.PAYOS_LIVE_ENABLED === 'true';
  const checksumKey = (process.env.PAYOS_CHECKSUM_KEY || '').trim();
  if (!liveEnabled || !checksumKey || checksumKey.startsWith('YOUR_')) {
    res.status(503).json({
      ok: false,
      locked: true,
      error: 'PayOS live webhook is locked until PAYOS_LIVE_ENABLED=true and PAYOS_CHECKSUM_KEY are configured.',
    });
    return;
  }

  const body = req.body;
  if (!body || !body.data || typeof body.signature !== 'string') {
    res.status(400).json({ ok: false, error: 'Invalid webhook payload' });
    return;
  }

  const verified = verifyPayosSignatureTimingSafe(body.data, body.signature, checksumKey);
  if (!verified) {
    res.status(401).json({ ok: false, error: 'Invalid HMAC signature' });
    return;
  }

  const orderCode = body.data.orderCode ?? null;
  const reference = body.data.reference ?? null;
  res.status(200).json({
    ok: true,
    verified: true,
    orderCode,
    reference,
    status: body.code === '00' ? 'verified_paid' : 'verified_non_paid',
  });
}
