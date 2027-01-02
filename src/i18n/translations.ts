import type { Locale } from '../types/denhub';

export const LOCALES: { code: Locale; label: string; short: string }[] = [
  { code: 'vi', label: 'Tiếng Việt', short: 'VI' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'zh-CN', label: '简体中文', short: '中文' },
  { code: 'ja', label: '日本語', short: 'JP' },
  { code: 'ko', label: '한국어', short: 'KR' },
  { code: 'es', label: 'Español', short: 'ES' },
];

export type TranslationKeys = {
  tagline: string;
  navClinics: string;
  navMap: string;
  navMarketplace: string;
  navAcademy: string;
  navAccount: string;
  bookNow: string;
  openWorkspace: string;
  consumerPortal: string;
  demoNotice: string;
  envDemo: string;
  envProd: string;
  prodGuardMsg: string;
  resetDemo: string;
  searchPlaceholder: string;
  searchBtn: string;
  allCities: string;
  allSpecialties: string;
  heroTitle: string;
  heroSubtitle: string;
  statOrgs: string;
  statBranches: string;
  statDentists: string;
  statPatients: string;
  featuredClinics: string;
  viewAll: string;
  specialtiesTitle: string;
  packagesTitle: string;
  emergencyTitle: string;
  familyCareTitle: string;
  tourismTitle: string;
  insuranceTitle: string;
  reviewsTitle: string;
  journalTitle: string;
  faqTitle: string;
  verifiedDemo: string;
  sponsored: string;
  saveFavorite: string;
  savedFavorite: string;
  compare: string;
  viewDetail: string;
  bookAppointment: string;
  fromPrice: string;
  filters: string;
  sortBy: string;
  resultsCount: string;
  noResults: string;
  prev: string;
  next: string;
  pageOf: string;
  cancel: string;
  confirm: string;
  save: string;
  close: string;
  add: string;
  exportCsv: string;
  workspaceTitle: string;
  switchAccount: string;
  commandHint: string;
  // Workspace groups
  wsClinic: string;
  wsOdontogram: string;
  wsImaging: string;
  wsSpecialties: string;
  wsPlans: string;
  wsFinance: string;
  wsInventory: string;
  wsEquipment: string;
  wsLab: string;
  wsCrm: string;
  wsHr: string;
  wsInsurance: string;
  wsAi: string;
  wsBi: string;
  wsMasterData: string;
  wsAdmin: string;
  // Secondary routes
  careers: string;
  promotions: string;
  membership: string;
  dentists: string;
  services: string;
  // Booking
  bookingStep1: string;
  bookingStep2: string;
  bookingStep3: string;
  conflictError: string;
  bookingSuccess: string;
  // Footer
  footerRights: string;
  footerDemoDisclaimer: string;
  footerPlatform: string;
  footerEcosystem: string;
  footerSupport: string;
};

const vi: TranslationKeys = {
  tagline: 'Kết nối nha khoa. Nâng tầm nụ cười.',
  navClinics: 'Phòng khám',
  navMap: 'Bản đồ',
  navMarketplace: 'Chợ nha khoa',
  navAcademy: 'Đào tạo',
  navAccount: 'Hồ sơ',
  bookNow: 'Đặt lịch khám',
  openWorkspace: 'Không gian làm việc',
  consumerPortal: 'Cổng người dùng',
  demoNotice: 'Môi trường thử nghiệm: toàn bộ hồ sơ phòng khám, bác sĩ, bệnh nhân và giao dịch đều là dữ liệu giả lập minh họa.',
  envDemo: 'Môi trường thử nghiệm',
  envProd: 'Mô phỏng môi trường thật',
  prodGuardMsg: 'Chế độ mô phỏng môi trường thật đã tắt đăng nhập nhanh, dữ liệu mẫu và thanh toán giả lập để bảo đảm an toàn.',
  resetDemo: 'Đặt lại dữ liệu mẫu',
  searchPlaceholder: 'Tìm dịch vụ, bác sĩ, phòng khám hoặc quận...',
  searchBtn: 'Tìm kiếm',
  allCities: 'Tất cả tỉnh thành',
  allSpecialties: 'Tất cả chuyên khoa',
  heroTitle: 'Hệ sinh thái nha khoa thống nhất tại Việt Nam',
  heroSubtitle: 'Tìm kiếm phòng khám minh bạch giá, đặt lịch tránh trùng giờ, quản lý hồ sơ răng hàm mặt gia đình và vận hành phòng khám, labo, vật tư trên một nền tảng duy nhất.',
  statOrgs: 'Tổ chức nha khoa mẫu',
  statBranches: 'Chi nhánh trên bản đồ',
  statDentists: 'Hồ sơ bác sĩ',
  statPatients: 'Hồ sơ bệnh nhân mẫu',
  featuredClinics: 'Phòng khám nổi bật (dữ liệu mẫu)',
  viewAll: 'Xem tất cả',
  specialtiesTitle: 'Chuyên khoa điều trị',
  packagesTitle: 'Bảng giá tham khảo minh bạch',
  emergencyTitle: 'Danh bạ nha khoa cấp cứu',
  familyCareTitle: 'Chăm sóc răng miệng gia đình',
  tourismTitle: 'Du lịch nha khoa',
  insuranceTitle: 'Bảo hiểm & trả góp',
  reviewsTitle: 'Đánh giá từ người bệnh (mẫu)',
  journalTitle: 'Kiến thức sức khỏe răng miệng',
  faqTitle: 'Câu hỏi thường gặp',
  verifiedDemo: 'Xác minh mẫu',
  sponsored: 'Tài trợ',
  saveFavorite: 'Lưu',
  savedFavorite: 'Đã lưu',
  compare: 'So sánh',
  viewDetail: 'Xem chi tiết',
  bookAppointment: 'Đặt lịch',
  fromPrice: 'Từ',
  filters: 'Bộ lọc',
  sortBy: 'Sắp xếp',
  resultsCount: 'kết quả',
  noResults: 'Không tìm thấy kết quả phù hợp với bộ lọc hiện tại.',
  prev: 'Trước',
  next: 'Sau',
  pageOf: 'Trang',
  cancel: 'Hủy',
  confirm: 'Xác nhận',
  save: 'Lưu thay đổi',
  close: 'Đóng',
  add: 'Thêm mới',
  exportCsv: 'Xuất CSV',
  workspaceTitle: 'Điều hành hệ sinh thái',
  switchAccount: 'Đổi tài khoản mẫu',
  commandHint: 'Tìm nhanh (Ctrl+K)',
  wsClinic: 'Vận hành phòng khám',
  wsOdontogram: 'Sơ đồ răng FDI',
  wsImaging: 'Chẩn đoán hình ảnh',
  wsSpecialties: 'Chuyên khoa sâu',
  wsPlans: 'Kế hoạch điều trị',
  wsFinance: 'Tài chính & kế toán',
  wsInventory: 'Kho & mua hàng',
  wsEquipment: 'Thiết bị & vô trùng',
  wsLab: 'Xưởng Labo',
  wsCrm: 'Chăm sóc khách hàng',
  wsHr: 'Nhân sự & chứng chỉ',
  wsInsurance: 'Bảo hiểm & đối soát',
  wsAi: 'Trợ lý AI (Thử nghiệm)',
  wsBi: 'Báo cáo điều hành',
  wsMasterData: 'Danh mục dùng chung',
  wsAdmin: 'Quản trị & bảo mật',
  careers: 'Tuyển dụng',
  promotions: 'Ưu đãi',
  membership: 'Thành viên',
  dentists: 'Bác sĩ',
  services: 'Dịch vụ',
  bookingStep1: 'Chọn phòng khám & dịch vụ',
  bookingStep2: 'Chọn bác sĩ, ghế & giờ khám',
  bookingStep3: 'Thông tin người bệnh & xác nhận',
  conflictError: 'Khung giờ này bác sĩ hoặc ghế điều trị đã kín lịch. Vui lòng chọn giờ khác.',
  bookingSuccess: 'Đã ghi nhận lịch hẹn trong dữ liệu mẫu và gửi thông báo mô phỏng.',
  footerRights: 'DENHUB. Nền tảng hệ sinh thái nha khoa hợp nhất (Bản V1.0 Thử nghiệm).',
  footerDemoDisclaimer: 'Tuyên bố minh bạch: không sử dụng dữ liệu bệnh nhân thật; các kết nối thanh toán, bản đồ trực tuyến, email, SMS và AI đang ở chế độ chờ cấu hình.',
  footerPlatform: 'Nền tảng',
  footerEcosystem: 'Hệ sinh thái',
  footerSupport: 'Hỗ trợ & pháp lý',
};

const en: TranslationKeys = {
  tagline: 'Connecting Dentistry. Elevating Smiles.',
  navClinics: 'Clinics',
  navMap: 'Map',
  navMarketplace: 'Marketplace',
  navAcademy: 'Academy',
  navAccount: 'Account',
  bookNow: 'Book Visit',
  openWorkspace: 'Workspaces',
  consumerPortal: 'Consumer Portal',
  demoNotice: 'Demo environment: all clinics, practitioners, patients, and transactions shown are synthetic sample data.',
  envDemo: 'Demo Mode',
  envProd: 'Production Guard Preview',
  prodGuardMsg: 'Production guard mode disables quick demo switching, sample operational records, and simulated payments for safety.',
  resetDemo: 'Reset Demo Data',
  searchPlaceholder: 'Search service, dentist, clinic, or district...',
  searchBtn: 'Search',
  allCities: 'All Cities',
  allSpecialties: 'All Specialties',
  heroTitle: 'Unified dental ecosystem across Vietnam',
  heroSubtitle: 'Discover transparent clinic pricing, book conflict-free visits, manage family dental records, and operate clinics, laboratories, and supplies from one platform.',
  statOrgs: 'Demo organizations',
  statBranches: 'Mapped branches',
  statDentists: 'Dentist profiles',
  statPatients: 'Sample patients',
  featuredClinics: 'Featured Clinics (Demo)',
  viewAll: 'View All',
  specialtiesTitle: 'Dental Specialties',
  packagesTitle: 'Transparent Indicative Pricing',
  emergencyTitle: 'Emergency Dental Directory',
  familyCareTitle: 'Family Dental Care',
  tourismTitle: 'Dental Tourism',
  insuranceTitle: 'Insurance & Installments',
  reviewsTitle: 'Patient Reviews (Sample)',
  journalTitle: 'Dental Health Journal',
  faqTitle: 'Frequently Asked Questions',
  verifiedDemo: 'Demo Verified',
  sponsored: 'Sponsored',
  saveFavorite: 'Save',
  savedFavorite: 'Saved',
  compare: 'Compare',
  viewDetail: 'View Details',
  bookAppointment: 'Book',
  fromPrice: 'From',
  filters: 'Filters',
  sortBy: 'Sort by',
  resultsCount: 'results',
  noResults: 'No records match your current filters.',
  prev: 'Prev',
  next: 'Next',
  pageOf: 'Page',
  cancel: 'Cancel',
  confirm: 'Confirm',
  save: 'Save Changes',
  close: 'Close',
  add: 'Add New',
  exportCsv: 'Export CSV',
  workspaceTitle: 'Ecosystem Operations',
  switchAccount: 'Switch Demo Account',
  commandHint: 'Quick Jump (Ctrl+K)',
  wsClinic: 'Clinic OS',
  wsOdontogram: 'FDI Odontogram',
  wsImaging: 'Medical Imaging',
  wsSpecialties: 'Specialties',
  wsPlans: 'Treatment Plans',
  wsFinance: 'Finance & Accounting',
  wsInventory: 'Inventory & POs',
  wsEquipment: 'Equipment & Sterile',
  wsLab: 'DENHUB Lab',
  wsCrm: 'CRM & Campaigns',
  wsHr: 'HR & Credentials',
  wsInsurance: 'Insurance Claims',
  wsAi: 'AI Assistant (Demo)',
  wsBi: 'BI Dashboards',
  wsMasterData: 'Master Data',
  wsAdmin: 'Admin & Security',
  careers: 'Careers',
  promotions: 'Promotions',
  membership: 'Membership',
  dentists: 'Dentists',
  services: 'Services',
  bookingStep1: 'Choose clinic & service',
  bookingStep2: 'Choose dentist, chair & time',
  bookingStep3: 'Patient details & confirm',
  conflictError: 'That dentist or dental chair is already booked for the selected time slot.',
  bookingSuccess: 'Appointment recorded in demo storage with simulated notification.',
  footerRights: 'DENHUB. Unified Dental Ecosystem Platform (V1.0 Demo).',
  footerDemoDisclaimer: 'Transparency note: no real patient data is used. Live payment, map tiles, email, SMS, and AI providers await one-time production setup.',
  footerPlatform: 'Platform',
  footerEcosystem: 'Ecosystem',
  footerSupport: 'Support & Policy',
};

const zhCN: TranslationKeys = {
  ...en,
  tagline: '连接牙科，绽放笑容。',
  navClinics: '诊所',
  navMap: '地图',
  navMarketplace: '商城',
  navAcademy: '学院',
  navAccount: '账户',
  bookNow: '预约就诊',
  openWorkspace: '工作台',
  consumerPortal: '患者门户',
  demoNotice: '演示环境：所有诊所、医生、患者与交易均为虚构示例数据。',
  envDemo: '演示模式',
  envProd: '生产安全预览',
  resetDemo: '重置演示数据',
  searchPlaceholder: '搜索项目、医生、诊所或城区...',
  searchBtn: '搜索',
  allCities: '全部城市',
  allSpecialties: '全部专科',
  heroTitle: '统一的一站式牙科生态系统',
  heroSubtitle: '透明比价、防冲突预约、家庭牙科档案、诊所运营、技工室与耗材采购全面协同。',
  featuredClinics: '精选诊所（示例）',
  viewAll: '查看全部',
  specialtiesTitle: '牙科专科',
  packagesTitle: '透明参考价格',
  emergencyTitle: '急诊牙科目录',
  familyCareTitle: '家庭口腔护理',
  tourismTitle: '牙科旅游',
  insuranceTitle: '保险与分期',
  reviewsTitle: '患者评价（示例）',
  journalTitle: '口腔健康知识',
  faqTitle: '常见问题',
  saveFavorite: '收藏',
  savedFavorite: '已收藏',
  compare: '对比',
  viewDetail: '查看详情',
  bookAppointment: '预约',
  wsClinic: '诊所运营系统',
  wsOdontogram: 'FDI牙位图',
  wsImaging: '医学影像',
  wsSpecialties: '专科工作台',
  wsPlans: '治疗计划',
  wsFinance: '财务会计',
  wsInventory: '库存采购',
  wsEquipment: '设备灭菌',
  wsLab: '技工室',
  wsCrm: '客户管理',
  wsHr: '人事资质',
  wsInsurance: '保险理赔',
  wsAi: 'AI助手（演示）',
  wsBi: '经营分析',
  wsMasterData: '主数据',
  wsAdmin: '管理与安全',
  careers: '招聘',
  promotions: '优惠',
  membership: '会员',
  dentists: '医生',
  services: '项目',
};

const ja: TranslationKeys = {
  ...en,
  tagline: '歯科をつなぎ、笑顔を高める。',
  navClinics: 'クリニック',
  navMap: 'マップ',
  navMarketplace: 'マーケット',
  navAcademy: 'アカデミー',
  navAccount: 'マイページ',
  bookNow: '予約する',
  openWorkspace: 'ワークスペース',
  consumerPortal: '患者ポータル',
  demoNotice: 'デモ環境：表示されているクリニック・医師・患者・取引はすべて架空のサンプルデータです。',
  envDemo: 'デモモード',
  envProd: '本番ガード確認',
  resetDemo: 'デモ初期化',
  searchPlaceholder: '診療内容・医師・医院・地域を検索...',
  searchBtn: '検索',
  allCities: '全地域',
  allSpecialties: '全診療科',
  heroTitle: '統合型デンタルエコシステム',
  heroSubtitle: '料金透明な医院検索、重複防止予約、家族の歯式管理、クリニック・技工所・資材調達を一元管理。',
  featuredClinics: '注目のクリニック（デモ）',
  viewAll: 'すべて表示',
  specialtiesTitle: '診療科目',
  packagesTitle: '透明な参考料金表',
  emergencyTitle: '救急歯科ディレクトリ',
  wsClinic: '医院運営OS',
  wsOdontogram: 'FDI歯式図',
  wsImaging: '医療画像',
  wsSpecialties: '専門診療',
  wsPlans: '治療計画',
  wsFinance: '財務・会計',
  wsInventory: '在庫・発注',
  wsEquipment: '機器・滅菌',
  wsLab: '技工所連携',
  wsCrm: 'CRM・案内',
  wsHr: '人事・資格',
  wsInsurance: '保険請求',
  wsAi: 'AI支援（デモ）',
  wsBi: '経営BI',
  wsMasterData: 'マスタ管理',
  wsAdmin: '管理・保安',
  careers: '採用',
  promotions: 'キャンペーン',
  membership: '会員',
  dentists: '医師',
  services: '診療',
};

const ko: TranslationKeys = {
  ...en,
  tagline: '치과를 연결하고, 미소를 높입니다.',
  navClinics: '치과',
  navMap: '지도',
  navMarketplace: '마켓',
  navAcademy: '아카데미',
  navAccount: '내 정보',
  bookNow: '진료 예약',
  openWorkspace: '워크스페이스',
  consumerPortal: '환자 포털',
  demoNotice: '데모 환경: 모든 치과, 의료진, 환자 및 결제 기록은 가상 샘플 데이터입니다.',
  envDemo: '데모 모드',
  envProd: '운영 보안 미리보기',
  resetDemo: '데모 초기화',
  searchPlaceholder: '진료, 의사, 치과, 지역 검색...',
  searchBtn: '검색',
  allCities: '전체 지역',
  allSpecialties: '전체 진료과',
  heroTitle: '통합 치과 생태계 플랫폼',
  heroSubtitle: '투명한 진료비 탐색, 중복 방지 예약, 가족 치아 기록 관리, 병원·기공소·재료 구매를 한곳에서 운영합니다.',
  featuredClinics: '추천 치과 (데모)',
  viewAll: '전체 보기',
  wsClinic: '병원 운영 OS',
  wsOdontogram: 'FDI 치아차트',
  wsImaging: '의료 영상',
  wsSpecialties: '전문 진료과',
  wsPlans: '치료 계획',
  wsFinance: '재무·회계',
  wsInventory: '재고·발주',
  wsEquipment: '장비·멸균',
  wsLab: '기공소 관리',
  wsCrm: '고객 관리',
  wsHr: '인사·면허',
  wsInsurance: '보험 청구',
  wsAi: 'AI 보조 (데모)',
  wsBi: '경영 지표',
  wsMasterData: '기준 정보',
  wsAdmin: '관리·보안',
  careers: '채용',
  promotions: '프로모션',
  membership: '멤버십',
  dentists: '의료진',
  services: '진료',
};

const es: TranslationKeys = {
  ...en,
  tagline: 'Conectando la odontología. Elevando sonrisas.',
  navClinics: 'Clínicas',
  navMap: 'Mapa',
  navMarketplace: 'Mercado',
  navAcademy: 'Academia',
  navAccount: 'Cuenta',
  bookNow: 'Reservar cita',
  openWorkspace: 'Operaciones',
  consumerPortal: 'Portal paciente',
  demoNotice: 'Entorno demo: todas las clínicas, doctores, pacientes y pagos son datos ficticios de muestra.',
  envDemo: 'Modo demo',
  envProd: 'Guardia producción',
  resetDemo: 'Restablecer demo',
  searchPlaceholder: 'Buscar servicio, dentista, clínica o distrito...',
  searchBtn: 'Buscar',
  allCities: 'Todas las ciudades',
  allSpecialties: 'Todas las especialidades',
  heroTitle: 'Ecosistema dental unificado',
  heroSubtitle: 'Explore precios transparentes, reserve sin conflictos, gestione el historial familiar y opere clínicas, laboratorios y suministros.',
  featuredClinics: 'Clínicas destacadas (demo)',
  viewAll: 'Ver todo',
  wsClinic: 'Gestión clínica',
  wsOdontogram: 'Odontograma FDI',
  wsImaging: 'Imagen médica',
  wsSpecialties: 'Especialidades',
  wsPlans: 'Planes de tratamiento',
  wsFinance: 'Finanzas y caja',
  wsInventory: 'Inventario y compras',
  wsEquipment: 'Equipos y esterilización',
  wsLab: 'Laboratorio',
  wsCrm: 'CRM y campañas',
  wsHr: 'RR. HH. y licencias',
  wsInsurance: 'Seguros',
  wsAi: 'Asistente IA (demo)',
  wsBi: 'Analítica BI',
  wsMasterData: 'Datos maestros',
  wsAdmin: 'Admin y seguridad',
  careers: 'Empleo',
  promotions: 'Promociones',
  membership: 'Membresía',
  dentists: 'Dentistas',
  services: 'Servicios',
};

export const TRANSLATIONS: Record<Locale, TranslationKeys> = {
  vi,
  en,
  'zh-CN': zhCN,
  ja,
  ko,
  es,
};

export function t(locale: Locale, key: keyof TranslationKeys): string {
  return TRANSLATIONS[locale][key] ?? TRANSLATIONS.vi[key];
}

export function formatVnd(amount: number, locale: Locale = 'vi'): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  const formatted = new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US').format(safe);
  return `${formatted} đ`;
}

export const SPECIALTY_LABELS: Record<string, { vi: string; en: string }> = {
  general: { vi: 'Nha khoa tổng quát', en: 'General Dentistry' },
  preventive: { vi: 'Dự phòng', en: 'Preventive Care' },
  orthodontics: { vi: 'Chỉnh nha', en: 'Orthodontics' },
  implant: { vi: 'Cấy ghép Implant', en: 'Implantology' },
  prosthodontics: { vi: 'Phục hình sứ', en: 'Prosthodontics' },
  endodontics: { vi: 'Nội nha', en: 'Endodontics' },
  periodontics: { vi: 'Nha chu', en: 'Periodontics' },
  pediatric: { vi: 'Nha khoa trẻ em', en: 'Pediatric Dentistry' },
  oral_surgery: { vi: 'Phẫu thuật hàm mặt', en: 'Oral Surgery' },
  cosmetic: { vi: 'Thẩm mỹ nha khoa', en: 'Cosmetic Dentistry' },
};

export function specialtyLabel(code: string, locale: Locale): string {
  const entry = SPECIALTY_LABELS[code];
  if (!entry) return code;
  return locale === 'vi' ? entry.vi : entry.en;
}

export const LOCALE_ROADMAP: readonly {
  code: string;
  label: string;
  status: 'complete' | 'partial' | 'planned';
}[] = [
  { code: 'vi', label: 'Tiếng Việt', status: 'complete' },
  { code: 'en', label: 'English', status: 'complete' },
  { code: 'zh-CN', label: '简体中文', status: 'partial' },
  { code: 'ja', label: '日本語', status: 'partial' },
  { code: 'ko', label: '한국어', status: 'partial' },
  { code: 'es', label: 'Español', status: 'partial' },
  { code: 'th', label: 'ไทย (Thai)', status: 'planned' },
] as const;
