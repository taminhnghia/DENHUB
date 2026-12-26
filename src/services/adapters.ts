export type AdapterStatus = 'simulated_demo' | 'requires_config' | 'disabled_safety';

export interface IntegrationAdapter {
  id: string;
  name: string;
  category: string;
  envVars: string[];
  status: AdapterStatus;
  descriptionVi: string;
  descriptionEn: string;
}

export const INTEGRATION_ADAPTERS: IntegrationAdapter[] = [
  {
    id: 'supabase_auth',
    name: 'Supabase Auth',
    category: 'Identity & MFA',
    envVars: ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'],
    status: 'requires_config',
    descriptionVi: 'Xác thực thật, phiên làm việc an toàn và sẵn sàng MFA. Bản mẫu đang dùng tài khoản chuyển đổi cục bộ.',
    descriptionEn: 'Production auth, session management, and MFA readiness. Demo uses local role switching.',
  },
  {
    id: 'supabase_postgres',
    name: 'Supabase PostgreSQL',
    category: 'Database & RLS',
    envVars: ['DATABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
    status: 'requires_config',
    descriptionVi: 'Đã chuẩn bị migration SQL và chính sách RLS trong supabase/migrations/001_denhub_schema.sql.',
    descriptionEn: 'Migration SQL and RLS policies prepared in supabase/migrations/001_denhub_schema.sql.',
  },
  {
    id: 'supabase_storage',
    name: 'Supabase Storage (Private)',
    category: 'Medical Files',
    envVars: ['SUPABASE_STORAGE_BUCKET_MEDICAL'],
    status: 'requires_config',
    descriptionVi: 'Lưu trữ riêng tư cho phim X-quang, ảnh nội nha và file STL với đường dẫn ký ngắn hạn.',
    descriptionEn: 'Private medical bucket for radiographs, clinical photos, and STL files with signed URLs.',
  },
  {
    id: 'payos',
    name: 'PayOS Webhook Adapter',
    category: 'Payments',
    envVars: ['PAYOS_CLIENT_ID', 'PAYOS_API_KEY', 'PAYOS_CHECKSUM_KEY'],
    status: 'simulated_demo',
    descriptionVi: 'Thanh toán mô phỏng kèm mã chống trùng lặp (idempotency key); chế độ thật bắt buộc kiểm tra chữ ký HMAC.',
    descriptionEn: 'Simulated checkout with idempotency key; production enforces HMAC webhook signature verification.',
  },
  {
    id: 'email_resend',
    name: 'SMTP / Resend Email',
    category: 'Messaging',
    envVars: ['SMTP_HOST', 'RESEND_API_KEY', 'MAIL_FROM'],
    status: 'simulated_demo',
    descriptionVi: 'Ghi nhận nhật ký email nhắc lịch mô phỏng cục bộ, không gửi ra ngoài khi chưa cấu hình.',
    descriptionEn: 'Logs appointment confirmation emails locally in demo mode without sending externally.',
  },
  {
    id: 'sms_gateway',
    name: 'SMS Gateway (VN Brandname)',
    category: 'Messaging',
    envVars: ['SMS_API_URL', 'SMS_API_KEY', 'SMS_SENDER_ID'],
    status: 'simulated_demo',
    descriptionVi: 'Sẵn sàng tích hợp OTP và nhắc hẹn qua SMS; đang chạy chế độ mô phỏng.',
    descriptionEn: 'Prepared for OTP and reminder SMS; currently simulated in demo.',
  },
  {
    id: 'map_osm',
    name: 'MapLibre GL / OpenStreetMap',
    category: 'Geospatial',
    envVars: ['MAP_STYLE_URL', 'MAP_TILE_API_KEY'],
    status: 'simulated_demo',
    descriptionVi: 'Bản đồ tương tác nội bộ theo tọa độ Việt Nam để chạy ổn định không cần khóa API.',
    descriptionEn: 'Interactive built-in Vietnam coordinate map running cleanly offline; ready to swap MapLibre tile style.',
  },
  {
    id: 'ai_provider',
    name: 'Server-side AI Assistant',
    category: 'Clinical Assist',
    envVars: ['GEMINI_API_KEY'],
    status: 'disabled_safety',
    descriptionVi: 'Tạm giữ ở chế độ mô phỏng có kiểm soát. Không gửi hồ sơ định danh bệnh nhân ra bên ngoài.',
    descriptionEn: 'Held in labeled demo mode. No identifiable medical records are sent to external AI services.',
  },
  {
    id: 'dicom_viewer',
    name: 'Validated DICOM Viewer',
    category: 'Imaging',
    envVars: ['DICOM_VIEWER_ENDPOINT'],
    status: 'requires_config',
    descriptionVi: 'Đọc siêu dữ liệu DICOM cơ bản. Không tuyên bố giá trị chẩn đoán khi chưa kiểm định thiết bị y tế.',
    descriptionEn: 'Displays metadata only. Does not claim diagnostic-grade rendering without clinical validation.',
  },
  {
    id: 'einvoice',
    name: 'e-Invoice Adapter',
    category: 'Accounting',
    envVars: ['EINVOICE_PROVIDER', 'EINVOICE_API_KEY', 'TAX_CODE'],
    status: 'requires_config',
    descriptionVi: 'Chuẩn bị cấu trúc dữ liệu hóa đơn điện tử tách biệt với phiếu báo giá dự toán.',
    descriptionEn: 'Structured e-invoice interface strictly separated from treatment cost estimates.',
  },
  {
    id: 'shipping',
    name: 'Logistics / Shipping Adapter',
    category: 'Marketplace & Lab',
    envVars: ['SHIPPING_API_URL', 'SHIPPING_API_TOKEN'],
    status: 'simulated_demo',
    descriptionVi: 'Theo dõi giao mẫu labo và đơn chợ nha khoa ở trạng thái giả lập.',
    descriptionEn: 'Simulated parcel tracking for lab deliveries and marketplace orders.',
  },
];

// Decimal-safe integer VND monetary helper
export function calcInvoiceTotals(subtotalVnd: number, discountVnd: number, taxRatePct = 0) {
  const sub = Math.max(0, Math.round(subtotalVnd));
  const disc = Math.min(sub, Math.max(0, Math.round(discountVnd)));
  const taxable = sub - disc;
  const tax = Math.round((taxable * taxRatePct) / 100);
  const total = taxable + tax;
  return { subtotalVnd: sub, discountVnd: disc, taxVnd: tax, totalVnd: total };
}

export function createIdempotencyKey(prefix = 'PAY'): string {
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}-${Date.now()}-${rand}`;
}
