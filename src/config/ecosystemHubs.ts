export type EcosystemHubId = 'life' | 'clinic' | 'trade' | 'control';

export interface EcosystemHubMeta {
  id: EcosystemHubId;
  name: string;
  taglineVi: string;
  taglineEn: string;
  descriptionVi: string;
  descriptionEn: string;
  pillars: string[];
  primaryRoute: string;
  modules: {
    id: string;
    labelVi: string;
    labelEn: string;
    subVi: string;
    subEn: string;
    route: string;
  }[];
}

/**
 * DENHUB V7.0 Unified Architecture:
 * Preserves all 12 ecosystem pillars inside 4 cohesive hubs sharing One ID
 * (ready for cross-platform linkage with the TIM ecosystem).
 */
export const TIM_ONE_ID_CONTRACT = {
  provider: 'supabase_auth',
  identityModel: 'one_id_unified',
  supportsExternalLinkTable: 'public.external_identity_links',
  requiresMfaForClinicalRoles: true,
  allowSelfAdminEscalation: false,
} as const;

export const ECOSYSTEM_HUBS: readonly EcosystemHubMeta[] = [
  {
    id: 'life',
    name: 'DENHUB Life',
    taglineVi: 'Khám phá, đặt lịch và chăm sóc nụ cười',
    taglineEn: 'Discover clinics, book visits, and track oral care',
    descriptionVi: 'Tìm phòng khám trên bản đồ, đặt lịch chống trùng giờ, ưu đãi dự phòng, hội viên tích điểm và hồ sơ gia đình.',
    descriptionEn: 'Map-first discovery, conflict-free booking, preventive offers, loyalty points, and family dental profiles.',
    pillars: ['DENHUB Care', 'DENHUB GEO 360', 'DENHUB Academy', 'DENHUB Connect'],
    primaryRoute: '/clinics',
    modules: [
      { id: 'home', labelVi: 'Khám phá & Ưu đãi', labelEn: 'Discover & Offers', subVi: 'Tìm kiếm & đặt lịch nhanh', subEn: 'Search & quick booking', route: '/' },
      { id: 'map', labelVi: 'Bản đồ thông minh', labelEn: 'Smart Map', subVi: 'OpenFreeMap & OSM', subEn: 'OpenFreeMap & OSM', route: '/map' },
      { id: 'account', labelVi: 'Hồ sơ bệnh nhân', labelEn: 'Patient 360', subVi: 'Gia đình & đồng thuận', subEn: 'Family & consent', route: '/account' },
      { id: 'promotions', labelVi: 'Ưu đãi & Voucher', labelEn: 'Offers & Vouchers', subVi: 'Chăm sóc dự phòng', subEn: 'Preventive care offers', route: '/promotions' },
      { id: 'membership', labelVi: 'Thành viên & Điểm', labelEn: 'Membership & Points', subVi: 'Sổ cái tích điểm', subEn: 'Append-only ledger', route: '/membership' },
      { id: 'academy', labelVi: 'Đào tạo', labelEn: 'Academy', subVi: 'Khóa học & kiểm tra', subEn: 'Courses & quizzes', route: '/academy' },
      { id: 'tools', labelVi: 'Bộ công cụ DT01–DT20', labelEn: 'Smart Tools DT01–DT20', subVi: 'Ước tính chi phí & tiện ích', subEn: 'Cost & planning tools', route: '/tools' },
    ],
  },
  {
    id: 'clinic',
    name: 'DENHUB Clinic',
    taglineVi: 'Vận hành phòng khám và lâm sàng hợp nhất',
    taglineEn: 'Unified clinical and practice operations',
    descriptionVi: 'Tiếp nhận, hàng chờ ghế, buồng khám 3 cột, sơ đồ răng FDI, hình ảnh, kế hoạch điều trị, tài chính và chuỗi chi nhánh.',
    descriptionEn: 'Check-in queue, 3-column operatory, FDI odontogram, imaging, treatment plans, billing, and multi-branch operations.',
    pillars: ['DENHUB Clinic', 'DENHUB Doctor', 'DENHUB Finance', 'DENHUB Chain'],
    primaryRoute: '/workspace/clinic',
    modules: [
      { id: 'clinic_os', labelVi: 'Điều phối phòng khám', labelEn: 'Clinic OS', subVi: 'Tiếp nhận & ghế nha khoa', subEn: 'Queue & chairs', route: '/workspace/clinic' },
      { id: 'clinical_cmd', labelVi: 'Trung tâm lâm sàng', labelEn: 'Clinical Command', subVi: 'Buồng khám 3 cột', subEn: '3-column operatory', route: '/workspace/clinical-command' },
      { id: 'odontogram', labelVi: 'Sơ đồ răng FDI', labelEn: 'FDI Odontogram', subVi: 'Bệnh án & nha chu', subEn: 'Chart & perio records', route: '/workspace/odontogram' },
      { id: 'imaging', labelVi: 'Hình ảnh & Phim', labelEn: 'Imaging', subVi: 'Kho riêng tư ký URL', subEn: 'Private signed storage', route: '/workspace/imaging' },
      { id: 'plans', labelVi: 'Kế hoạch điều trị', labelEn: 'Treatment Plans', subVi: 'Phê duyệt & giai đoạn', subEn: 'Approvals & phases', route: '/workspace/treatment-plans' },
      { id: 'finance', labelVi: 'Tài chính & PayOS', labelEn: 'Finance & PayOS', subVi: 'Hóa đơn & công nợ', subEn: 'Invoices & AR', route: '/workspace/finance' },
      { id: 'chain', labelVi: 'Chuỗi đa chi nhánh', labelEn: 'Multi-Branch Chain', subVi: 'Điều chuyển & KPI', subEn: 'Transfers & KPIs', route: '/workspace/chain' },
    ],
  },
  {
    id: 'trade',
    name: 'DENHUB Trade',
    taglineVi: 'Gian hàng B2B, kho vật tư và Labo',
    taglineEn: 'B2B storefront, inventory, and dental labs',
    descriptionVi: 'Chợ vật tư và gian hàng riêng cho phòng khám/nhà cung cấp, báo giá RFQ, đơn mua PO, tồn kho FEFO và xưởng Labo ẩn PII.',
    descriptionEn: 'Clinic & supplier storefronts, RFQs, purchase orders, FEFO inventory lots, and PII-minimized lab orders.',
    pillars: ['DENHUB Supply', 'DENHUB Lab', 'DENHUB Careers'],
    primaryRoute: '/marketplace',
    modules: [
      { id: 'marketplace', labelVi: 'Chợ & Gian hàng', labelEn: 'Storefronts & B2B', subVi: 'Phòng khám & NCC', subEn: 'Clinics & suppliers', route: '/marketplace' },
      { id: 'inventory', labelVi: 'Mua hàng & Kho FEFO', labelEn: 'Supply & Inventory', subVi: 'RFQ, PO & lô hạn dùng', subEn: 'RFQ, PO & expiry lots', route: '/workspace/inventory' },
      { id: 'equipment', labelVi: 'Thiết bị & Bảo trì', labelEn: 'Equipment', subVi: 'Lịch hiệu chuẩn & lỗi', subEn: 'Maintenance logs', route: '/workspace/equipment' },
      { id: 'lab', labelVi: 'Xưởng Labo', labelEn: 'Dental Lab', subVi: 'Kanban 10 bước ẩn PII', subEn: '10-stage PII-safe lab', route: '/workspace/lab' },
      { id: 'careers', labelVi: 'Tuyển dụng', labelEn: 'Careers', subVi: 'Nhân sự & chứng chỉ', subEn: 'Roles & credentials', route: '/careers' },
    ],
  },
  {
    id: 'control',
    name: 'DENHUB Control',
    taglineVi: 'Quản trị, bảo mật, CMS và go-live',
    taglineEn: 'Governance, security, CMS, and go-live control',
    descriptionVi: 'One ID & MFA, CMS nội dung/ưu đãi, kiểm soát RLS, khóa tiếp nhận bệnh nhân thật, thông báo đẩy và bảng thiết lập.',
    descriptionEn: 'One ID & MFA, content/offers CMS, RLS governance, real-patient intake lock, push notices, and setup wizard.',
    pillars: ['DENHUB Admin & Security'],
    primaryRoute: '/admin/owner',
    modules: [
      { id: 'owner', labelVi: 'Owner Center (TIM)', labelEn: 'Owner Center (TIM)', subVi: 'SUPER_OWNER & hạ tầng', subEn: 'SUPER_OWNER & infra', route: '/admin/owner' },
      { id: 'cms', labelVi: 'CMS & Ưu đãi', labelEn: 'CMS & Promotions', subVi: 'Bài viết, banner & voucher', subEn: 'Articles, banners & offers', route: '/workspace/cms' },
      { id: 'comms', labelVi: 'Thông báo & Đẩy', labelEn: 'Notifications & Push', subVi: 'Lọc dữ liệu nhạy cảm', subEn: 'Privacy-redacted alerts', route: '/workspace/communications' },
      { id: 'onboarding', labelVi: 'One ID & MFA', labelEn: 'One ID & MFA', subVi: 'Đăng nhập & xác thực', subEn: 'Sign in & TOTP MFA', route: '/onboarding' },
      { id: 'bi', labelVi: 'Phân tích BI', labelEn: 'BI Analytics', subVi: 'Chỉ số vận hành', subEn: 'Operations analytics', route: '/workspace/bi' },
      { id: 'admin', labelVi: 'RBAC & Kiểm toán', labelEn: 'RBAC & Audit', subVi: 'Nhật ký & Feature Flags', subEn: 'Audit logs & flags', route: '/workspace/admin' },
      { id: 'setup', labelVi: 'Thiết lập hệ thống', labelEn: 'System Setup', subVi: 'Trạng thái dịch vụ thật', subEn: 'Live readiness checks', route: '/admin/system/setup' },
      { id: 'czero', labelVi: 'Customer Zero', labelEn: 'Customer Zero', subVi: 'Nghiệm thu 12 trụ cột', subEn: '12-pillar acceptance', route: '/workspace/customer-zero' },
    ],
  },
] as const;

export function getHubForRoute(routePath: string): EcosystemHubId {
  const clean = routePath.split('?')[0];
  for (const hub of ECOSYSTEM_HUBS) {
    if (hub.modules.some((m) => m.route !== '/' && clean.startsWith(m.route))) {
      return hub.id;
    }
  }
  return 'life';
}
