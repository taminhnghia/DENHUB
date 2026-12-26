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
    descriptionVi: 'Đã chuẩn bị migration SQL, PostGIS và chính sách RLS trong supabase/migrations/001–004.',
    descriptionEn: 'Migration SQL, PostGIS, and RLS policies prepared in supabase/migrations/001–004.',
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
    status: 'requires_config',
    descriptionVi: 'MapLibre GL JS + OpenFreeMap (miễn phí, không cần API key) kèm Leaflet/OpenStreetMap tự động dự phòng; Routing API trực tiếp đang chờ cấu hình.',
    descriptionEn: 'MapLibre GL JS + OpenFreeMap (keyless) with automatic Leaflet/OSM fallback; live routing API awaiting config.',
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

/** Ensures sensitive clinical details are never sent inside unsecured email or SMS payloads. */
export function sanitizeNotificationText(text: string): string {
  return text
    .replace(/\b(K0[0-9]\.[0-9]|ICD-?10[:\s]*\S+)\b/gi, '[mã lâm sàng đã ẩn]')
    .replace(/(dị ứng|bệnh án|chẩn đoán|đơn thuốc|thuốc)\s*:[^.;\n]+/gi, '$1: [xem trong cổng bảo mật DENHUB]');
}

export interface FeatureRegistryEntry {
  module: string;
  route: string;
  permission: string;
  dataSource: string;
  status: 'implemented' | 'demo_simulated';
  externalDep: string;
  prodReadiness: 'requires_backend' | 'ready_static';
}

export const ROUTE_FEATURE_REGISTRY: FeatureRegistryEntry[] = [
  { module: 'Consumer Homepage', route: '/', permission: 'public:read', dataSource: 'DenhubStore + DentalAvailabilityService', status: 'implemented', externalDep: 'Không bắt buộc', prodReadiness: 'ready_static' },
  { module: 'Clinic Directory & 360', route: '/clinics', permission: 'public:read', dataSource: 'DenhubStore (branches, reviews, availability)', status: 'implemented', externalDep: 'Không bắt buộc', prodReadiness: 'requires_backend' },
  { module: 'Doctor Directory & 360', route: '/dentists', permission: 'public:read', dataSource: 'DenhubStore (practitioners)', status: 'implemented', externalDep: 'Kiểm định CCHN thật', prodReadiness: 'requires_backend' },
  { module: 'Service Discovery Engine', route: '/services', permission: 'public:read', dataSource: 'DENTAL_SERVICES (16 nhóm dịch vụ)', status: 'implemented', externalDep: 'Duyệt nội dung y khoa', prodReadiness: 'requires_backend' },
  { module: 'Smart Map GEO 360', route: '/map', permission: 'public:read', dataSource: 'GeoSeed (250 điểm) + DentalAvailabilityService', status: 'implemented', externalDep: 'OpenFreeMap / OSM / Routing', prodReadiness: 'requires_backend' },
  { module: 'Booking Engine', route: '/booking', permission: 'public:read / appointment:book', dataSource: 'DentalAvailabilityService + DenhubStore', status: 'implemented', externalDep: 'Server transaction + SMS/Email', prodReadiness: 'requires_backend' },
  { module: 'Patient 360 & Family', route: '/account', permission: 'patient:self_read / family:manage', dataSource: 'DenhubStore (EHR, plans, consent, family)', status: 'demo_simulated', externalDep: 'Supabase Auth + RLS', prodReadiness: 'requires_backend' },
  { module: 'Marketplace 360 & Supply', route: '/marketplace', permission: 'public:read / marketplace:buy', dataSource: 'DenhubStore (500 SP, 30 NCC, RFQ, PO, AP)', status: 'demo_simulated', externalDep: 'PayOS HMAC + Logistics', prodReadiness: 'requires_backend' },
  { module: 'Academy & Careers', route: '/academy, /careers', permission: 'public:read / academy:enroll', dataSource: 'DenhubStore (50 khóa, 100 việc làm)', status: 'demo_simulated', externalDep: 'LMS video storage', prodReadiness: 'requires_backend' },
  { module: 'Clinic OS & Reception', route: '/workspace/clinic', permission: 'clinic:read / queue:manage', dataSource: 'DenhubStore (appointments, chairs, queue ẩn PII)', status: 'demo_simulated', externalDep: 'PostgreSQL + Audit log', prodReadiness: 'requires_backend' },
  { module: 'Clinical Command & Odontogram', route: '/workspace/clinical-command, /workspace/odontogram', permission: 'odontogram:write / ehr:sign', dataSource: 'DenhubStore (FDI, Undo/Redo, Perio)', status: 'demo_simulated', externalDep: 'PostgreSQL + 3D/DICOM', prodReadiness: 'requires_backend' },
  { module: 'Treatment Plans & Specialties', route: '/workspace/treatment-plans, /workspace/specialties', permission: 'plan:write', dataSource: 'DenhubStore (500 kế hoạch, 5 chuyên khoa)', status: 'demo_simulated', externalDep: 'E-signature pháp lý', prodReadiness: 'requires_backend' },
  { module: 'Lab 360 (Kanban 10 bước)', route: '/workspace/lab', permission: 'lab:read_min_pii / lab:create', dataSource: 'DenhubStore (20 Labo, 10 giai đoạn, ẩn PII)', status: 'demo_simulated', externalDep: 'Private STL Storage', prodReadiness: 'requires_backend' },
  { module: 'Inventory & Costing', route: '/workspace/inventory', permission: 'inventory:*', dataSource: 'DenhubStore (12 lô FEFO, Recall, giá vốn)', status: 'demo_simulated', externalDep: 'PostgreSQL transactions', prodReadiness: 'requires_backend' },
  { module: 'Finance 360 & Payments', route: '/workspace/finance', permission: 'finance:*', dataSource: 'DenhubStore (600 HĐ, AR/AP, chi nhánh/bác sĩ)', status: 'demo_simulated', externalDep: 'PayOS + e-Invoice', prodReadiness: 'requires_backend' },
  { module: 'Chain 360 (Multi-branch)', route: '/workspace/chain', permission: 'org:* / bi:chain', dataSource: 'DenhubStore (30 tổ chức, 60 chi nhánh)', status: 'demo_simulated', externalDep: 'Org-scoped RLS', prodReadiness: 'requires_backend' },
  { module: 'Communication Center', route: '/workspace/communications', permission: 'crm:manage / clinic:read', dataSource: 'DenhubStore (in-app, email/sms sim, 6 ngôn ngữ)', status: 'demo_simulated', externalDep: 'SMTP / Resend / SMS VN', prodReadiness: 'requires_backend' },
  { module: 'Customer Zero & 12 Pillars', route: '/workspace/customer-zero', permission: 'platform:* / clinic:read', dataSource: 'Live A–E smoke runner + SMP05 parity', status: 'implemented', externalDep: 'Playwright E2E CI', prodReadiness: 'ready_static' },
  { module: 'Smart Tools (DT01–DT20)', route: '/tools', permission: 'public:read', dataSource: 'Live dataset calculators (non-diagnostic)', status: 'implemented', externalDep: 'Không bắt buộc', prodReadiness: 'ready_static' },
  { module: 'GEO & Connect Control Center', route: '/workspace/geo', permission: 'platform:*', dataSource: 'MapDiagnostics + DomainEvents + Connect API', status: 'demo_simulated', externalDep: 'PostGIS + Webhook queue', prodReadiness: 'requires_backend' },
  { module: 'Admin, Security & Moderation', route: '/workspace/admin', permission: 'platform:* / audit:read', dataSource: 'DenhubStore (flags, audit, 9 SaaS plans, Go-Live Gate)', status: 'demo_simulated', externalDep: 'Authz backend + WAF', prodReadiness: 'requires_backend' },
];
