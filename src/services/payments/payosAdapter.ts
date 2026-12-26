/**
 * PayOS Integration Adapter Contract (V6.0.0-RC1)
 *
 * Strategy: CODE FIRST – SERVICES LAST.
 * Never store PAYOS_CHECKSUM_KEY, PAYOS_API_KEY, or PAYOS_CLIENT_ID in browser code.
 * Signature verification and real webhook settlement MUST execute strictly on the server.
 */

export type PayosPaymentStatus = 'pending' | 'paid' | 'cancelled' | 'failed';

export interface PayosPaymentRequest {
  orderCode: number;
  amountVnd: number;
  description: string;
  returnUrl: string;
  cancelUrl: string;
  idempotencyKey: string;
}

export interface PayosWebhookPayload {
  orderCode: number;
  amount: number;
  code: string; // '00' indicates success per PayOS spec
  desc: string;
  reference: string;
  transactionDateTime: string;
  signature: string;
}

export function buildCanonicalPayosQuery(data: Record<string, string | number>): string {
  return Object.keys(data)
    .sort()
    .map((key) => `${key}=${data[key] ?? ''}`)
    .join('&');
}

export function validatePayosRequest(req: PayosPaymentRequest): { ok: boolean; error?: string } {
  if (!Number.isInteger(req.orderCode) || req.orderCode <= 0) {
    return { ok: false, error: 'orderCode phải là số nguyên dương.' };
  }
  if (!Number.isInteger(req.amountVnd) || req.amountVnd <= 0) {
    return { ok: false, error: 'amountVnd phải là số nguyên dương (VNĐ).' };
  }
  if (!req.idempotencyKey || req.idempotencyKey.length < 8) {
    return { ok: false, error: 'Thiếu idempotencyKey hợp lệ.' };
  }
  if (!/^https?:\/\//.test(req.returnUrl) || !/^https?:\/\//.test(req.cancelUrl)) {
    return { ok: false, error: 'returnUrl/cancelUrl phải dùng giao thức http/https.' };
  }
  return { ok: true };
}

export function reconcilePayosWebhook(
  payload: PayosWebhookPayload,
  expectedAmountVnd: number,
  seenReferences: ReadonlySet<string>,
  signatureVerifiedOnServer: boolean,
): { status: PayosPaymentStatus | 'duplicate_ignored'; settled: boolean; reason: string } {
  if (!signatureVerifiedOnServer) {
    return { status: 'failed', settled: false, reason: 'Chưa xác minh chữ ký HMAC phía máy chủ.' };
  }
  if (seenReferences.has(payload.reference)) {
    return { status: 'duplicate_ignored', settled: false, reason: 'Sự kiện webhook trùng lặp đã được bỏ qua.' };
  }
  if (payload.code === '00' && payload.amount === expectedAmountVnd) {
    return { status: 'paid', settled: true, reason: 'Đối soát thành công đúng số tiền và chữ ký.' };
  }
  if (payload.code === '01' || /cancel/i.test(payload.desc)) {
    return { status: 'cancelled', settled: false, reason: 'Giao dịch đã bị hủy.' };
  }
  return { status: 'failed', settled: false, reason: 'Sai lệch số tiền hoặc mã trạng thái thanh toán.' };
}
