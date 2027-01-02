import { sanitizeNotificationText } from './adapters';
import type { RoleId } from '../types/denhub';

// 1. Onboarding & Anti-Admin-Escalation Contract (SMP 07-08 Section 02)
export const ALLOWED_PUBLIC_REGISTRATION_ROLES: readonly RoleId[] = [
  'patient',
  'dentist',
  'clinic_owner',
  'supplier',
  'lab_manager',
  'instructor',
] as const;

export function validateRegistrationRole(role: string): {
  allowed: boolean;
  requiresVerification: boolean;
  reason?: string;
} {
  const normalized = role.trim().toLowerCase();
  if (normalized === 'super_owner' || normalized === 'super_admin' || normalized === 'platform_admin' || normalized === 'admin') {
    return {
      allowed: false,
      requiresVerification: true,
      reason: 'Không cho phép tự đăng ký SUPER_OWNER hoặc bất kỳ quyền quản trị nào.',
    };
  }
  if (!ALLOWED_PUBLIC_REGISTRATION_ROLES.includes(role as RoleId)) {
    return {
      allowed: false,
      requiresVerification: true,
      reason: 'Không cho phép tự đăng ký quyền quản trị hoặc vai trò không hợp lệ.',
    };
  }
  return {
    allowed: true,
    requiresVerification: role !== 'patient',
  };
}

// 2. Secure Medical Storage Bucket Definitions & Upload Guard (SMP 07-08 Section 04)
export const PRIVATE_MEDICAL_BUCKETS = [
  'patient-documents',
  'dental-images',
  'xray-images',
  'medical-consents',
  'treatment-records',
  'clinic-documents',
] as const;

export const PUBLIC_ASSET_BUCKETS = [
  'clinic-public-images',
  'product-images',
  'marketing-assets',
] as const;

export type StorageBucketName =
  | (typeof PRIVATE_MEDICAL_BUCKETS)[number]
  | (typeof PUBLIC_ASSET_BUCKETS)[number];

const ALLOWED_MIME_TYPES: Record<'private' | 'public', readonly string[]> = {
  private: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/dicom', 'model/stl'],
  public: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'],
};

const MAX_UPLOAD_BYTES: Record<'private' | 'public', number> = {
  private: 25 * 1024 * 1024, // 25 MB max per clinical file
  public: 5 * 1024 * 1024, // 5 MB max per public asset
};

export function isPrivateMedicalBucket(bucket: string): boolean {
  return (PRIVATE_MEDICAL_BUCKETS as readonly string[]).includes(bucket);
}

export function validateMedicalUpload(
  bucket: StorageBucketName,
  mimeType: string,
  sizeBytes: number,
  isPatientRecord: boolean,
): { ok: boolean; error?: string; requiresSignedUrl: boolean } {
  const isPrivate = isPrivateMedicalBucket(bucket);
  if (isPatientRecord && !isPrivate) {
    return {
      ok: false,
      error: 'Từ chối tải lên: hồ sơ bệnh nhân chỉ được lưu trong private bucket.',
      requiresSignedUrl: true,
    };
  }
  const bucketKind = isPrivate ? 'private' : 'public';
  if (!ALLOWED_MIME_TYPES[bucketKind].includes(mimeType)) {
    return {
      ok: false,
      error: `Định dạng file không được phép (${mimeType}).`,
      requiresSignedUrl: isPrivate,
    };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_UPLOAD_BYTES[bucketKind]) {
    return {
      ok: false,
      error: `Dung lượng file vượt quá giới hạn cho phép (${MAX_UPLOAD_BYTES[bucketKind] / (1024 * 1024)} MB).`,
      requiresSignedUrl: isPrivate,
    };
  }
  return { ok: true, requiresSignedUrl: isPrivate };
}

// 3. Safe SMTP Email Template Catalog (SMP 07-08 Section 07)
export type EmailTemplateKey =
  | 'account_verify'
  | 'password_reset'
  | 'appointment_confirmed'
  | 'appointment_rescheduled'
  | 'appointment_cancelled'
  | 'appointment_reminder'
  | 'followup_reminder'
  | 'payment_confirmed'
  | 'order_notification'
  | 'internal_notification';

export const EMAIL_TEMPLATES: Record<EmailTemplateKey, { subjectVi: string; subjectEn: string; bodyVi: string }> = {
  account_verify: {
    subjectVi: 'Xác minh tài khoản DENHUB',
    subjectEn: 'Verify your DENHUB account',
    bodyVi: 'Vui lòng mở liên kết xác minh để kích hoạt tài khoản của bạn.',
  },
  password_reset: {
    subjectVi: 'Đặt lại mật khẩu DENHUB',
    subjectEn: 'Reset your DENHUB password',
    bodyVi: 'Chúng tôi nhận được yêu cầu đặt lại mật khẩu. Liên kết có hiệu lực trong 30 phút.',
  },
  appointment_confirmed: {
    subjectVi: 'Xác nhận lịch hẹn khám nha khoa',
    subjectEn: 'Appointment confirmed',
    bodyVi: 'Lịch hẹn của bạn đã được xác nhận. Chi tiết lâm sàng chỉ hiển thị trong cổng bảo mật.',
  },
  appointment_rescheduled: {
    subjectVi: 'Thông báo đổi lịch hẹn',
    subjectEn: 'Appointment rescheduled',
    bodyVi: 'Lịch hẹn của bạn đã được cập nhật sang khung giờ mới.',
  },
  appointment_cancelled: {
    subjectVi: 'Thông báo hủy lịch hẹn',
    subjectEn: 'Appointment cancelled',
    bodyVi: 'Lịch hẹn đã được hủy theo yêu cầu. Bạn có thể đặt lại bất cứ lúc nào.',
  },
  appointment_reminder: {
    subjectVi: 'Nhắc lịch khám sắp tới',
    subjectEn: 'Upcoming appointment reminder',
    bodyVi: 'Đây là email nhắc lịch khám định kỳ tại phòng khám nha khoa.',
  },
  followup_reminder: {
    subjectVi: 'Nhắc lịch tái khám dự phòng',
    subjectEn: 'Preventive follow-up reminder',
    bodyVi: 'Đã đến kỳ kiểm tra răng miệng dự phòng. Đăng nhập DENHUB để chọn lịch phù hợp.',
  },
  payment_confirmed: {
    subjectVi: 'Xác nhận thanh toán',
    subjectEn: 'Payment confirmation',
    bodyVi: 'Giao dịch đã được máy chủ đối soát thành công. Mã tham chiếu lưu trong lịch sử giao dịch.',
  },
  order_notification: {
    subjectVi: 'Cập nhật đơn hàng / Labo',
    subjectEn: 'Order update',
    bodyVi: 'Đơn hàng vật tư hoặc đơn chế tác Labo (ẩn thông tin bệnh nhân) đã chuyển trạng thái.',
  },
  internal_notification: {
    subjectVi: 'Thông báo vận hành nội bộ',
    subjectEn: 'Internal operations notice',
    bodyVi: 'Có cập nhật mới trong không gian làm việc DENHUB. Vui lòng đăng nhập để xử lý.',
  },
};

export function renderSafeEmail(templateKey: EmailTemplateKey, extraNote = ''): {
  subject: string;
  body: string;
  privacySanitized: true;
} {
  const tpl = EMAIL_TEMPLATES[templateKey];
  const safeExtra = extraNote ? `\n${sanitizeNotificationText(extraNote)}` : '';
  return {
    subject: tpl.subjectVi,
    body: `${tpl.bodyVi}${safeExtra}`,
    privacySanitized: true,
  };
}

// 4. Production Fail-Closed Environment Validator (SMP 07-08 Section 12 & 15)
const REQUIRED_PRODUCTION_VARS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'DATABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'SUPABASE_STORAGE_BUCKET_MEDICAL',
  'PAYOS_CLIENT_ID',
  'PAYOS_API_KEY',
  'PAYOS_CHECKSUM_KEY',
] as const;

export function evaluateProductionConfig(env: Record<string, string | undefined>): {
  mode: 'DEMO' | 'PRODUCTION';
  readyForProduction: boolean;
  missingRequired: string[];
} {
  const mode = env.VITE_APP_ENV === 'PRODUCTION' ? 'PRODUCTION' : 'DEMO';
  if (mode === 'DEMO') {
    return { mode, readyForProduction: false, missingRequired: [...REQUIRED_PRODUCTION_VARS] };
  }
  const missingRequired = REQUIRED_PRODUCTION_VARS.filter((k) => {
    const val = (env[k] || '').trim();
    return !val || val.startsWith('YOUR_') || val === 'MY_GEMINI_API_KEY';
  });
  return {
    mode,
    readyForProduction: missingRequired.length === 0,
    missingRequired: [...missingRequired],
  };
}
