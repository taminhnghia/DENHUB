import type {
  Appointment,
  AuditLog,
  Branch,
  Chair,
  CourseItem,
  CrmLead,
  DemoAccount,
  DentalService,
  EquipmentItem,
  ImplantCase,
  InsuranceClaim,
  InventoryLot,
  Invoice,
  JobListing,
  JournalArticle,
  LabOrder,
  MarketplaceProduct,
  MedicalImageAsset,
  MedicalRecord,
  MonthlyFinancialPoint,
  Organization,
  OrthoCase,
  Patient,
  Practitioner,
  StockMovement,
  ToothObservation,
  TreatmentPlan,
  DomainEvent,
  NotificationItem,
  ReviewItem,
  BranchTransfer,
} from '../types/denhub';

// Generated high-res local asset paths (Phase 1 output)
export const IMG_HERO = '/src/assets/images/hero_dental_clinic_1798281240438.jpg';
export const IMG_DENTIST = '/src/assets/images/dentist_specialist_portrait_1798281240318.jpg';
export const IMG_SUITE = '/src/assets/images/clinic_treatment_suite_1798281240432.jpg';
export const IMG_LAB = '/src/assets/images/dental_lab_zirconia_1798281238544.jpg';
export const IMG_ACADEMY = '/src/assets/images/dental_academy_training_1798281242363.jpg';

// Deterministic Mulberry32 PRNG so seed data is 100% reproducible
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20261226);
const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];
const randInt = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;

const CITIES = [
  { city: 'TP. Hồ Chí Minh', lat: 10.7769, lng: 106.7009, districts: ['Quận 1', 'Quận 3', 'Quận 7', 'Bình Thạnh', 'Thủ Đức', 'Phú Nhuận'] },
  { city: 'Hà Nội', lat: 21.0285, lng: 105.8542, districts: ['Ba Đình', 'Hoàn Kiếm', 'Cầu Giấy', 'Đống Đa', 'Hai Bà Trưng'] },
  { city: 'Đà Nẵng', lat: 16.0544, lng: 108.2022, districts: ['Hải Châu', 'Thanh Khê', 'Sơn Trà'] },
  { city: 'Hải Phòng', lat: 20.8449, lng: 106.6881, districts: ['Hồng Bàng', 'Ngô Quyền'] },
  { city: 'Cần Thơ', lat: 10.0452, lng: 105.7469, districts: ['Ninh Kiều', 'Cái Răng'] },
  { city: 'Nha Trang', lat: 12.2388, lng: 109.1967, districts: ['Lộc Thọ', 'Vĩnh Hải'] },
  { city: 'Huế', lat: 16.4637, lng: 107.5909, districts: ['Phú Hội', 'Vĩnh Ninh'] },
];

const SPECIALTIES = [
  'general',
  'preventive',
  'orthodontics',
  'implant',
  'prosthodontics',
  'endodontics',
  'periodontics',
  'pediatric',
  'oral_surgery',
  'cosmetic',
];

const LAST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương'];
const MID_NAMES = ['Văn', 'Thị', 'Minh', 'Quốc', 'Thanh', 'Ngọc', 'Hoàng', 'Gia', 'Đức', 'Thu', 'Hữu', 'Lan', 'Anh'];
const FIRST_NAMES = ['An', 'Bình', 'Châu', 'Dũng', 'Hà', 'Hải', 'Hùng', 'Hương', 'Khoa', 'Khánh', 'Linh', 'Long', 'Mai', 'Nam', 'Ngân', 'Phúc', 'Quân', 'Quỳnh', 'Sơn', 'Tâm', 'Thảo', 'Trang', 'Tuấn', 'Vy', 'Yến'];

const makeName = () => `${pick(LAST_NAMES)} ${pick(MID_NAMES)} ${pick(FIRST_NAMES)}`;

export const DENTAL_SERVICES: DentalService[] = [
  {
    id: 'srv-01', slug: 'kham-tong-quat-cao-voi', code: 'GEN-001', category: 'Dự phòng', specialty: 'preventive',
    nameVi: 'Khám tổng quát & lấy cao răng siêu âm', nameEn: 'Checkup & Ultrasonic Scaling',
    durationMin: 40, priceMinVnd: 350000, priceMaxVnd: 600000, warrantyMonths: 0,
    stepsVi: ['Khám lâm sàng & lập sơ đồ răng FDI', 'Chụp X-quang khi có chỉ định bác sĩ', 'Cạo vôi siêu âm & đánh bóng', 'Hướng dẫn vệ sinh răng miệng'],
    stepsEn: ['Clinical exam & FDI charting', 'Radiograph if clinically indicated', 'Ultrasonic scaling & polishing', 'Oral hygiene guidance'],
    isFeatured: true,
  },
  {
    id: 'srv-02', slug: 'nieng-rang-khay-trong-suot', code: 'ORT-001', category: 'Chỉnh nha', specialty: 'orthodontics',
    nameVi: 'Chỉnh nha khay trong suốt', nameEn: 'Clear Aligner Orthodontics',
    durationMin: 60, priceMinVnd: 45000000, priceMaxVnd: 110000000, warrantyMonths: 24,
    stepsVi: ['Scan 3D dấu răng & chụp phim sọ nghiêng', 'Bác sĩ lập phác đồ dịch chuyển răng', 'Giao khay theo từng giai đoạn', 'Tái khám điều chỉnh định kỳ 4–6 tuần'],
    stepsEn: ['3D intraoral scan & cephalometric X-ray', 'Dentist-approved movement plan', 'Staged aligner delivery', 'Follow-up every 4–6 weeks'],
    isFeatured: true,
  },
  {
    id: 'srv-03', slug: 'cay-ghep-implant-don-le', code: 'IMP-001', category: 'Implant', specialty: 'implant',
    nameVi: 'Cấy ghép Implant đơn lẻ (tham khảo)', nameEn: 'Single Dental Implant (Indicative)',
    durationMin: 90, priceMinVnd: 18000000, priceMaxVnd: 38000000, warrantyMonths: 60,
    stepsVi: ['Khảo sát xương hàm & lập kế hoạch phẫu thuật', 'Cấy trụ Implant theo dõi số lô', 'Theo dõi tích hợp xương 8–16 tuần', 'Phục hình mão sứ trên abutment'],
    stepsEn: ['Bone assessment & surgical planning', 'Implant placement with lot tracking', 'Osseointegration follow-up 8–16 weeks', 'Crown restoration on abutment'],
    isFeatured: true,
  },
  {
    id: 'srv-04', slug: 'boc-rang-su-zirconia', code: 'PRO-001', category: 'Phục hình', specialty: 'prosthodontics',
    nameVi: 'Mão sứ Zirconia toàn phần', nameEn: 'Full Zirconia Crown',
    durationMin: 60, priceMinVnd: 4500000, priceMaxVnd: 8500000, warrantyMonths: 60,
    stepsVi: ['Khám tủy & chuẩn bị cùi răng', 'Quét STL & chọn màu răng với Labo', 'Lắp răng tạm bảo vệ', 'Thử & gắn mão sứ cố định'],
    stepsEn: ['Vitality check & preparation', 'STL scan & lab shade matching', 'Temporary crown placement', 'Try-in & final cementation'],
    isFeatured: true,
  },
  {
    id: 'srv-05', slug: 'dieu-tri-tuy-noi-nha', code: 'END-001', category: 'Nội nha', specialty: 'endodontics',
    nameVi: 'Điều trị tủy răng hàm', nameEn: 'Molar Root Canal Treatment',
    durationMin: 75, priceMinVnd: 1800000, priceMaxVnd: 3500000, warrantyMonths: 12,
    stepsVi: ['Gây tê cục bộ & đặt đê cao su', 'Làm sạch & tạo hình ống tủy', 'Trám bít kín khít ống tủy', 'Tái tạo cùi hoặc chỉ định mão bảo vệ'],
    stepsEn: ['Local anesthesia & rubber dam', 'Cleaning & shaping canals', 'Hermetic obturation', 'Core build-up or crown recommendation'],
    isFeatured: false,
  },
  {
    id: 'srv-06', slug: 'tram-rang-composite', code: 'GEN-002', category: 'Tổng quát', specialty: 'general',
    nameVi: 'Trám răng thẩm mỹ Composite', nameEn: 'Composite Restoration',
    durationMin: 35, priceMinVnd: 400000, priceMaxVnd: 900000, warrantyMonths: 12,
    stepsVi: ['Loại bỏ mô sâu răng', 'Xử lý bề mặt & dán keo', 'Đắp từng lớp Composite & chiếu đèn', 'Chỉnh khớp cắn & đánh bóng'],
    stepsEn: ['Caries removal', 'Etching & bonding', 'Incremental composite cure', 'Occlusion check & polish'],
    isFeatured: true,
  },
  {
    id: 'srv-07', slug: 'nho-rang-khon-sieu-am', code: 'SUR-001', category: 'Phẫu thuật', specialty: 'oral_surgery',
    nameVi: 'Nhổ răng khôn hàm dưới bằng sóng siêu âm', nameEn: 'Piezo Wisdom Tooth Extraction',
    durationMin: 60, priceMinVnd: 2200000, priceMaxVnd: 4800000, warrantyMonths: 0,
    stepsVi: ['Chụp phim đánh giá vị trí dây thần kinh', 'Gây tê & nhổ răng ít sang chấn', 'Cầm máu, khâu & dặn dò hậu phẫu', 'Tái khám cắt chỉ sau 7 ngày'],
    stepsEn: ['Radiograph nerve proximity review', 'Atraumatic extraction', 'Hemostasis & post-op care', 'Suture check after 7 days'],
    isFeatured: true,
  },
  {
    id: 'srv-08', slug: 'kham-nha-khoa-tre-em', code: 'PED-001', category: 'Trẻ em', specialty: 'pediatric',
    nameVi: 'Khám răng trẻ em & bôi vecni Fluor', nameEn: 'Pediatric Checkup & Fluoride Varnish',
    durationMin: 30, priceMinVnd: 300000, priceMaxVnd: 600000, warrantyMonths: 0,
    stepsVi: ['Làm quen tâm lý nhẹ nhàng', 'Kiểm tra răng sữa & mọc răng vĩnh viễn', 'Bôi vecni Fluor ngừa sâu răng', 'Tư vấn phụ huynh'],
    stepsEn: ['Gentle child adaptation', 'Primary & eruption check', 'Fluoride varnish', 'Parent counseling'],
    isFeatured: false,
  },
  {
    id: 'srv-09', slug: 'dieu-tri-viem-nha-chu', code: 'PER-001', category: 'Nha chu', specialty: 'periodontics',
    nameVi: 'Điều trị nha chu & làm sạch túi lợi', nameEn: 'Periodontal Scaling & Root Planing',
    durationMin: 60, priceMinVnd: 1500000, priceMaxVnd: 3800000, warrantyMonths: 0,
    stepsVi: ['Đo túi nha chu theo từng vị trí răng', 'Làm sạch dưới nướu', 'Tái đánh giá mô nướu sau 4 tuần'],
    stepsEn: ['Pocket depth charting', 'Subgingival debridement', 'Tissue re-evaluation at 4 weeks'],
    isFeatured: false,
  },
  {
    id: 'srv-10', slug: 'dan-su-veneer', code: 'COS-001', category: 'Thẩm mỹ', specialty: 'cosmetic',
    nameVi: 'Mặt dán sứ Veneer thủy tinh', nameEn: 'Glass-Ceramic Veneer',
    durationMin: 90, priceMinVnd: 6500000, priceMaxVnd: 11000000, warrantyMonths: 60,
    stepsVi: ['Thiết kế nụ cười số & thử mockup', 'Xử lý bảo tồn men răng tối thiểu', 'Chế tác labo & gắn dán kỹ thuật số'],
    stepsEn: ['Digital smile mockup', 'Minimally invasive enamel prep', 'Lab milling & adhesive bonding'],
    descriptionVi: 'Mặt dán sứ mỏng gắn lên bề mặt ngoài răng giúp cải thiện màu sắc và hình thể răng bảo tồn mô răng tối đa.',
    preparationVi: 'Khám đánh giá men răng, khớp cắn và vệ sinh lấy cao răng trước khi thực hiện.',
    followUpVi: 'Tái khám kiểm tra khớp cắn sau 1 tuần và định kỳ 6 tháng/lần.',
    requirementsVi: 'Bác sĩ RHM chuyên sâu phục hình thẩm mỹ.',
    isFeatured: false,
  },
  {
    id: 'srv-11', slug: 'kham-tong-quat-chuyen-sau', code: 'GEN-003', category: 'Khám tổng quát', specialty: 'general',
    nameVi: 'Khám tổng quát & tầm soát bệnh lý răng miệng', nameEn: 'Comprehensive Oral Examination',
    durationMin: 30, priceMinVnd: 200000, priceMaxVnd: 450000, warrantyMonths: 0,
    stepsVi: ['Khai thác bệnh sử & dị ứng', 'Khám lâm sàng toàn bộ cung răng & nướu', 'Lập sơ đồ răng FDI & tư vấn phương án dự phòng'],
    stepsEn: ['Medical & allergy review', 'Full-mouth clinical exam', 'FDI charting & preventive counseling'],
    descriptionVi: 'Đánh giá toàn diện tình trạng răng, nướu và niêm mạc miệng làm cơ sở lập kế hoạch chăm sóc phù hợp.',
    preparationVi: 'Mang theo hồ sơ khám cũ hoặc danh sách thuốc đang dùng nếu có.',
    followUpVi: 'Nên tái khám định kỳ mỗi 6 tháng.',
    requirementsVi: 'Bác sĩ Răng Hàm Mặt có chứng chỉ hành nghề.',
    isFeatured: false,
  },
  {
    id: 'srv-12', slug: 'nieng-rang-mac-cai', code: 'ORT-002', category: 'Chỉnh nha', specialty: 'orthodontics',
    nameVi: 'Chỉnh nha mắc cài kim loại / sứ', nameEn: 'Fixed Bracket Orthodontics',
    durationMin: 60, priceMinVnd: 28000000, priceMaxVnd: 58000000, warrantyMonths: 24,
    stepsVi: ['Chụp phim Panorama & Cephalometric', 'Gắn mắc cài theo phác đồ cá nhân hóa', 'Tái khám siết dây cung mỗi 4 tuần', 'Tháo mắc cài & đeo hàm duy trì'],
    stepsEn: ['Panoramic & ceph imaging', 'Bracket bonding', 'Monthly adjustment visits', 'Debonding & retention'],
    descriptionVi: 'Điều chỉnh lệch lạc khớp cắn, chen chúc hoặc thưa răng bằng hệ thống mắc cài cố định.',
    preparationVi: 'Điều trị triệt để sâu răng và viêm nướu trước khi gắn mắc cài.',
    followUpVi: 'Tái khám đúng hẹn mỗi 4 tuần và tuân thủ hàm duy trì sau tháo niềng.',
    requirementsVi: 'Bác sĩ chuyên khoa chỉnh nha.',
    isFeatured: false,
  },
  {
    id: 'srv-13', slug: 'tay-trang-rang-phong-kham', code: 'COS-002', category: 'Thẩm mỹ', specialty: 'cosmetic',
    nameVi: 'Tẩy trắng răng an toàn tại phòng khám', nameEn: 'In-Office Teeth Whitening',
    durationMin: 60, priceMinVnd: 2500000, priceMaxVnd: 4500000, warrantyMonths: 0,
    stepsVi: ['Lấy cao răng & đo màu răng ban đầu', 'Cách ly bảo vệ nướu & môi', 'Chiếu đèn hoạt hóa thuốc tẩy nồng độ kiểm soát', 'Bôi gel chống ê buốt sau tẩy'],
    stepsEn: ['Scaling & shade record', 'Gingival isolation', 'Controlled light-activated gel', 'Desensitizing gel'],
    descriptionVi: 'Cải thiện độ sáng màu răng tự nhiên dưới sự giám sát trực tiếp của bác sĩ nha khoa.',
    preparationVi: 'Không chỉ định cho răng đang ê buốt nặng, sâu răng hở hoặc phụ nữ mang thai.',
    followUpVi: 'Tránh thực phẩm sẫm màu trong 48 giờ đầu sau tẩy trắng.',
    requirementsVi: 'Bác sĩ RHM hoặc điều dưỡng dưới giám sát.',
    isFeatured: false,
  },
  {
    id: 'srv-14', slug: 'ham-gia-thao-lap', code: 'PRO-002', category: 'Phục hình', specialty: 'prosthodontics',
    nameVi: 'Hàm giả tháo lắp bán phần / toàn phần', nameEn: 'Removable Partial / Full Dentures',
    durationMin: 60, priceMinVnd: 3500000, priceMaxVnd: 16000000, warrantyMonths: 24,
    stepsVi: ['Khám sống hàm & lấy dấu sơ khởi', 'Ghi dấu khớp cắn & thử răng sáp', 'Gửi đơn Labo chế tác hàm nhựa / khung kim loại', 'Giao hàm & chỉnh cộm đau'],
    stepsEn: ['Ridge assessment & impression', 'Bite registration & wax try-in', 'Lab fabrication', 'Delivery & adjustment'],
    descriptionVi: 'Giải pháp phục hồi chức năng ăn nhai và thẩm mỹ tiết kiệm cho trường hợp mất nhiều răng.',
    preparationVi: 'Kiểm tra và xử lý các chân răng lung lay không giữ được trước khi lấy dấu.',
    followUpVi: 'Tái khám chỉnh hàm sau 3–7 ngày sử dụng.',
    requirementsVi: 'Bác sĩ phục hình phối hợp Labo nha khoa.',
    isFeatured: false,
  },
  {
    id: 'srv-15', slug: 'cau-rang-su', code: 'PRO-003', category: 'Phục hình', specialty: 'prosthodontics',
    nameVi: 'Cầu răng sứ cố định (3 đơn vị)', nameEn: 'Fixed Dental Bridge (3-Unit)',
    durationMin: 75, priceMinVnd: 11000000, priceMaxVnd: 22000000, warrantyMonths: 60,
    stepsVi: ['Đánh giá răng trụ hai bên khoảng mất răng', 'Sửa soạn cùi & quét dấu STL gửi Labo', 'Lắp cầu răng tạm', 'Thử & gắn cố định cầu răng sứ'],
    stepsEn: ['Abutment tooth evaluation', 'Tooth prep & STL scan', 'Temporary bridge', 'Final cementation'],
    descriptionVi: 'Phục hồi khoảng mất 1–2 răng khi bệnh nhân chưa thể cấy ghép Implant.',
    preparationVi: 'Răng trụ cần chắc khỏe, không viêm quanh chóp.',
    followUpVi: 'Vệ sinh gầm cầu hàng ngày bằng chỉ nha khoa chuyên dụng hoặc máy tăm nước.',
    requirementsVi: 'Bác sĩ phục hình.',
    isFeatured: false,
  },
  {
    id: 'srv-16', slug: 'du-phong-tram-bit-ho-ranh', code: 'PRV-002', category: 'Dự phòng', specialty: 'preventive',
    nameVi: 'Trám bít hố rãnh dự phòng sâu răng', nameEn: 'Pit & Fissure Sealant',
    durationMin: 30, priceMinVnd: 250000, priceMaxVnd: 500000, warrantyMonths: 12,
    stepsVi: ['Làm sạch bề mặt hố rãnh răng hàm', 'Xử lý bề mặt men nhẹ nhàng', 'Đặt vật liệu sealant & chiếu đèn quang trùng hợp'],
    stepsEn: ['Surface cleaning', 'Enamel conditioning', 'Sealant placement & curing'],
    descriptionVi: 'Bảo vệ mặt nhai răng hàm mới mọc khỏi vi khuẩn và mảng bám gây sâu răng.',
    preparationVi: 'Áp dụng cho răng có hố rãnh sâu chưa bị sâu răng.',
    followUpVi: 'Kiểm tra độ lưu giữ lớp trám bít mỗi lần khám định kỳ 6 tháng.',
    requirementsVi: 'Bác sĩ RHM tổng quát hoặc nha khoa trẻ em.',
    isFeatured: false,
  },
];

export const ORG_SEED_NAMES = [
  'Oris Dental Group (Demo)',
  'Hệ thống Nha khoa An Tâm (Demo)',
  'Minh Đức Smile Center (Demo)',
  'Nha khoa Gia Đình Việt (Demo)',
  'Bệnh viện RHM Đông Nam (Demo)',
  'Saigon Implant Institute (Demo)',
  'Hanoi Ortho Care (Demo)',
  'Đà Nẵng Dental Hub (Demo)',
  'Cần Thơ Smile Clinic (Demo)',
  'Nha khoa Thiếu Nhi Nụ Cười (Demo)',
  'Bắc Ninh Ceramic Lab Group (Demo)',
  'Việt Dental Academy Network (Demo)',
  'Phú Mỹ Hưng Dental Care (Demo)',
  'Thủ Đức Digital Smile (Demo)',
  'Hoàn Kiếm Dental Clinic (Demo)',
  'Cầu Giấy Family Dental (Demo)',
  'Hải Phòng Smile Hub (Demo)',
  'Nha Trang Coastal Dental (Demo)',
  'Huế Heritage Dental (Demo)',
  'Bình Dương Ortho Center (Demo)',
  'Đồng Nai Implant Studio (Demo)',
  'Vũng Tàu Dental Care (Demo)',
  'Quy Nhơn Bright Smile (Demo)',
  'Buôn Ma Thuột Dental (Demo)',
  'Đà Lạt Eco Dental (Demo)',
  'Vinh City Dental Center (Demo)',
  'Thanh Hóa Smile Group (Demo)',
  'Nam Định Dental Clinic (Demo)',
  'Biên Hòa Prosthodontics (Demo)',
  'Long An Care Dental (Demo)',
];

// Expand base 16 dental services to 200 structured catalog entries (SMP05 Section 13)
const SERVICE_MODIFIERS = [
  { suffixVi: 'Tiêu chuẩn', suffixEn: 'Standard', mult: 1.0, durAdd: 0 },
  { suffixVi: 'Chuyên sâu', suffixEn: 'Advanced', mult: 1.18, durAdd: 10 },
  { suffixVi: 'Công nghệ cao', suffixEn: 'Digital Assisted', mult: 1.32, durAdd: 15 },
  { suffixVi: 'Gói gia đình', suffixEn: 'Family Care', mult: 0.92, durAdd: 0 },
  { suffixVi: 'Bảo tồn tối thiểu', suffixEn: 'Minimally Invasive', mult: 1.15, durAdd: 10 },
  { suffixVi: 'Tái khám định kỳ', suffixEn: 'Recall Visit', mult: 0.65, durAdd: -10 },
  { suffixVi: 'Tư vấn chuyên khoa', suffixEn: 'Specialist Consult', mult: 0.45, durAdd: -15 },
  { suffixVi: 'Gói du lịch nha khoa', suffixEn: 'Dental Tourism', mult: 1.25, durAdd: 20 },
  { suffixVi: 'Hội chẩn đa chuyên khoa', suffixEn: 'Multidisciplinary', mult: 1.1, durAdd: 15 },
  { suffixVi: 'Ưu tiên đặt sớm', suffixEn: 'Express Slot', mult: 1.08, durAdd: 0 },
  { suffixVi: 'Theo dõi sau điều trị', suffixEn: 'Post-Op Follow-up', mult: 0.4, durAdd: -15 },
  { suffixVi: 'Vật liệu cao cấp', suffixEn: 'Premium Material', mult: 1.45, durAdd: 15 },
];

export const ALL_DENTAL_SERVICES: DentalService[] = (() => {
  const list: DentalService[] = [...DENTAL_SERVICES];
  let idx = list.length;
  while (list.length < 200) {
    const base = DENTAL_SERVICES[idx % DENTAL_SERVICES.length];
    const mod = SERVICE_MODIFIERS[Math.floor(idx / DENTAL_SERVICES.length) % SERVICE_MODIFIERS.length];
    const n = list.length + 1;
    const min = Math.max(150000, Math.round((base.priceMinVnd * mod.mult) / 50000) * 50000);
    const max = Math.max(min + 100000, Math.round((base.priceMaxVnd * mod.mult) / 50000) * 50000);
    list.push({
      ...base,
      id: `srv-${String(n).padStart(3, '0')}`,
      slug: `${base.slug}-opt-${n}`,
      code: `${base.code.slice(0, 3)}-${String(n).padStart(3, '0')}`,
      nameVi: `${base.nameVi} — ${mod.suffixVi} (${n})`,
      nameEn: `${base.nameEn} — ${mod.suffixEn} (${n})`,
      durationMin: Math.max(20, base.durationMin + mod.durAdd),
      priceMinVnd: min,
      priceMaxVnd: max,
      isFeatured: false,
    });
    idx++;
  }
  return list;
})();

export interface DenhubDataset {
  organizations: Organization[];
  branches: Branch[];
  practitioners: Practitioner[];
  services: DentalService[];
  patients: Patient[];
  chairs: Chair[];
  appointments: Appointment[];
  toothObservations: ToothObservation[];
  medicalRecords: MedicalRecord[];
  treatmentPlans: TreatmentPlan[];
  medicalImages: MedicalImageAsset[];
  invoices: Invoice[];
  financialSeries: MonthlyFinancialPoint[];
  inventoryLots: InventoryLot[];
  stockMovements: StockMovement[];
  equipment: EquipmentItem[];
  labOrders: LabOrder[];
  marketplaceProducts: MarketplaceProduct[];
  courses: CourseItem[];
  jobs: JobListing[];
  articles: JournalArticle[];
  insuranceClaims: InsuranceClaim[];
  crmLeads: CrmLead[];
  orthoCases: OrthoCase[];
  implantCases: ImplantCase[];
  auditLogs: AuditLog[];
  demoAccounts: DemoAccount[];
  labs: { id: string; name: string; city: string; specialties: string[]; isDemo: true }[];
  suppliers: { id: string; name: string; city: string; verified: boolean; isDemo: true }[];
  notifications: NotificationItem[];
  reviews: ReviewItem[];
  branchTransfers: BranchTransfer[];
  domainEvents: DomainEvent[];
}

export function buildDeterministicDataset(): DenhubDataset {
  // Pure per-call PRNG so repeated seed runs produce identical, idempotent output
  const localRng = mulberry32(20261226);
  const localPick = <T,>(arr: T[]): T => arr[Math.floor(localRng() * arr.length)];
  const localRandInt = (min: number, max: number) => Math.floor(localRng() * (max - min + 1)) + min;
  const localMakeName = () => `${localPick(LAST_NAMES)} ${localPick(MID_NAMES)} ${localPick(FIRST_NAMES)}`;

  // 30 Dental Organizations (SMP05 Section 13)
  const organizations: Organization[] = ORG_SEED_NAMES.map((name, idx) => ({
    id: `org-${String(idx + 1).padStart(2, '0')}`,
    slug: `org-${idx + 1}`,
    name,
    type: idx === 4 ? 'hospital' : idx === 10 ? 'laboratory' : idx === 11 ? 'academy' : idx < 8 ? 'chain' : 'clinic',
    verified: idx < 24,
    sponsored: idx === 0 || idx === 2,
    isDemo: true,
    city: CITIES[idx % CITIES.length].city,
    branchCount: 2,
    subscriptionTier: idx < 6 ? 'enterprise' : idx < 16 ? 'professional' : 'clinic',
    monthlyFeeVnd: idx < 6 ? 4900000 : idx < 16 ? 2400000 : 990000,
    status: 'active',
    createdAt: `2025-${String((idx % 12) + 1).padStart(2, '0')}-10`,
  }));

  // 60 Clinic Branches across Vietnam (2 per organization)
  const branches: Branch[] = [];
  const branchImages = [IMG_HERO, IMG_SUITE, IMG_DENTIST, IMG_LAB, IMG_ACADEMY];
  for (let i = 0; i < 60; i++) {
    const org = organizations[i % organizations.length];
    const cityObj = CITIES[i % CITIES.length];
    const district = cityObj.districts[i % cityObj.districts.length];
    const kinds: Branch['entityKind'][] = ['clinic', 'clinic', 'clinic', 'hospital', 'specialist', 'lab', 'supplier', 'training', 'emergency'];
    const kind = i === 0 ? 'clinic' : i % 7 === 0 ? 'emergency' : kinds[i % kinds.length];
    const branchSpecs = [SPECIALTIES[i % SPECIALTIES.length], SPECIALTIES[(i + 2) % SPECIALTIES.length], 'general'];
    branches.push({
      id: `br-${String(i + 1).padStart(2, '0')}`,
      organizationId: org.id,
      slug: `${org.slug}-branch-${i + 1}`,
      name: i === 0 ? 'Oris Dental — Chi nhánh Quận 1 (Demo)' : `${org.name.replace(' (Demo)', '')} · ${district} (Demo)`,
      entityKind: kind,
      city: cityObj.city,
      district,
      address: `${12 + i * 5} Đường Mẫu ${district}, ${cityObj.city}`,
      lat: Number((cityObj.lat + (localRng() - 0.5) * 0.14).toFixed(5)),
      lng: Number((cityObj.lng + (localRng() - 0.5) * 0.14).toFixed(5)),
      phone: `028 7300 ${String(1000 + i).slice(-4)}`,
      openingHours: kind === 'emergency' ? '00:00 – 23:59 (24/7)' : '08:00 – 20:00',
      open24h: kind === 'emergency',
      specialties: Array.from(new Set(branchSpecs)),
      priceBand: i % 3 === 0 ? '$$$' : i % 2 === 0 ? '$$' : '$',
      rating: Number((4.3 + localRng() * 0.65).toFixed(1)),
      reviewCount: localRandInt(48, 620),
      chairCount: localRandInt(4, 14),
      roomCount: localRandInt(3, 10),
      verified: i < 48,
      sponsored: i === 0 || i === 5,
      image: branchImages[i % branchImages.length],
      isDemo: true,
      insuranceAccepted: ['Bảo Việt (Demo)', 'PVI Care (Demo)', 'Liberty Health (Demo)'].slice(0, localRandInt(1, 3)),
      dentalTourismReady: i < 16,
    });
  }

  // Chairs (6 per first 10 branches, 3 per remaining)
  const chairs: Chair[] = [];
  branches.forEach((br, bi) => {
    const count = bi < 10 ? 6 : 3;
    for (let c = 1; c <= count; c++) {
      chairs.push({
        id: `ch-${br.id}-${c}`,
        branchId: br.id,
        roomCode: `P${Math.ceil(c / 2)}`,
        name: `Ghế ${String(c).padStart(2, '0')}`,
        status: c === 1 ? 'occupied' : c === 2 ? 'sterilizing' : c === 6 ? 'maintenance' : 'available',
      });
    }
  });

  // 150 Dentist Profiles (SMP05 Section 13)
  const practitioners: Practitioner[] = Array.from({ length: 150 }, (_, i) => {
    const br = branches[i % branches.length];
    const spec = SPECIALTIES[i % SPECIALTIES.length];
    const name = i === 0 ? 'BS. CKI Nguyễn Minh Lan (Demo)' : `BS. ${localMakeName()} (Demo)`;
    return {
      id: `dr-${String(i + 1).padStart(3, '0')}`,
      organizationId: br.organizationId,
      branchId: br.id,
      slug: `bs-${i + 1}`,
      name,
      title: i % 4 === 0 ? 'Bác sĩ Chuyên khoa II' : i % 3 === 0 ? 'Bác sĩ Chuyên khoa I' : 'Bác sĩ Răng Hàm Mặt',
      specialty: spec,
      secondarySpecialties: [SPECIALTIES[(i + 3) % SPECIALTIES.length]],
      yearsExperience: localRandInt(4, 22),
      languages: i % 3 === 0 ? ['vi', 'en'] : i % 5 === 0 ? ['vi', 'en', 'ja'] : ['vi'],
      licenseCode: `DEMO-CCHN-${String(102400 + i)}`,
      licenseExpiresAt: i % 15 === 0 ? '2027-01-20' : `202${localRandInt(7, 9)}-08-15`,
      consultationFeeVnd: localRandInt(2, 6) * 100000,
      rating: Number((4.4 + localRng() * 0.55).toFixed(1)),
      reviewCount: localRandInt(24, 380),
      image: IMG_DENTIST,
      scheduleDays: ['T2', 'T3', 'T4', 'T5', 'T6', i % 2 === 0 ? 'T7' : 'CN'],
      isDemo: true,
    };
  });

  // 1,000 Fictional Patients (SMP05 Section 13)
  const patients: Patient[] = Array.from({ length: 1000 }, (_, i) => {
    const br = branches[i % branches.length];
    const isMainDemo = i === 0;
    const allergies = isMainDemo ? ['Penicillin (mẫu)'] : localRng() < 0.18 ? [localPick(['Lidocaine (mẫu)', 'Latex (mẫu)', 'Penicillin (mẫu)', 'Ibuprofen (mẫu)'])] : [];
    return {
      id: `pt-${String(i + 1).padStart(4, '0')}`,
      organizationId: br.organizationId,
      branchId: br.id,
      code: `BN-${String(260001 + i)}`,
      fullName: isMainDemo ? 'Trần Gia Huy (Mẫu)' : localMakeName(),
      dob: `${localRandInt(1968, 2016)}-${String(localRandInt(1, 12)).padStart(2, '0')}-${String(localRandInt(1, 28)).padStart(2, '0')}`,
      gender: i % 2 === 0 ? 'M' : 'F',
      phone: `09${String(localRandInt(10000000, 99999999))}`,
      email: `benhnhan.${i + 1}@demo.denhub.local`,
      city: br.city,
      allergies,
      medicalHistory: isMainDemo ? ['Tăng huyết áp nhẹ kiểm soát tốt'] : localRng() < 0.2 ? [localPick(['Tiểu đường type 2', 'Huyết áp cao', 'Viêm xoang mạn'])] : [],
      membershipTier: isMainDemo ? 'family' : localPick(['standard', 'standard', 'silver', 'gold', 'family']),
      rewardPoints: isMainDemo ? 2450 : localRandInt(0, 4800),
      marketingConsent: localRng() < 0.72,
      photoPublicConsent: false,
      outstandingBalanceVnd: isMainDemo ? 1500000 : localRng() < 0.22 ? localRandInt(5, 45) * 100000 : 0,
      relationships: isMainDemo
        ? [
            { id: 'rel-1', patientId: 'pt-0001', relatedName: 'Trần Minh Châu (Con gái - Mẫu)', relation: 'child', accessGranted: true, grantedAt: '2026-03-12' },
            { id: 'rel-2', patientId: 'pt-0001', relatedName: 'Lê Thu Hà (Vợ - Mẫu)', relation: 'spouse', accessGranted: true, grantedAt: '2026-03-12' },
          ]
        : [],
      isDemo: true,
      lastVisit: `2026-${String(localRandInt(1, 12)).padStart(2, '0')}-${String(localRandInt(1, 25)).padStart(2, '0')}`,
    };
  });

  // 2,000 Appointments (consistent relational links — SMP05 Section 13)
  const statuses: Appointment['status'][] = ['scheduled', 'confirmed', 'checked_in', 'in_chair', 'completed', 'completed', 'completed', 'cancelled', 'no_show'];
  const slots = ['08:30', '09:30', '10:30', '13:30', '14:30', '15:30', '16:30', '18:00'];
  const appointments: Appointment[] = Array.from({ length: 2000 }, (_, i) => {
    const pt = patients[i % patients.length];
    const br = branches.find((b) => b.id === pt.branchId) || branches[0];
    const dr = practitioners[i % practitioners.length];
    const brChairs = chairs.filter((c) => c.branchId === br.id);
    const ch = brChairs[i % brChairs.length] || chairs[0];
    const srv = ALL_DENTAL_SERVICES[i % DENTAL_SERVICES.length];
    const dayOffset = (i % 60) - 35;
    const baseDate = new Date(2026, 11, 26 + dayOffset);
    const date = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}-${String(baseDate.getDate()).padStart(2, '0')}`;
    const isToday = i < 18;
    return {
      id: `apt-${String(i + 1).padStart(4, '0')}`,
      organizationId: br.organizationId,
      branchId: br.id,
      patientId: pt.id,
      practitionerId: dr.id,
      chairId: ch.id,
      serviceId: srv.id,
      date: isToday ? '2026-12-26' : date,
      startTime: slots[i % slots.length],
      durationMin: srv.durationMin,
      status: isToday ? (['confirmed', 'checked_in', 'in_chair', 'scheduled', 'completed'][i % 5] as Appointment['status']) : statuses[i % statuses.length],
      source: localPick(['consumer_portal', 'reception', 'phone', 'followup']),
      notes: i % 3 === 0 ? 'Bệnh nhân yêu cầu tái khám đúng bác sĩ phụ trách.' : 'Khám theo lịch đặt trước.',
      createdAt: date,
    };
  });

  // Initial FDI Odontogram observations for flagship demo patients
  const toothObservations: ToothObservation[] = [
    { id: 'to-1', patientId: 'pt-0001', toothNumber: 16, surface: 'O', condition: 'caries', recordKind: 'observation', note: 'Sâu mặt nhai độ 2, chưa lộ tủy', recordedBy: 'BS. CKI Nguyễn Minh Lan', recordedAt: '2026-12-10', chartVersion: 2 },
    { id: 'to-2', patientId: 'pt-0001', toothNumber: 26, surface: 'whole', condition: 'crown', recordKind: 'existing', note: 'Mão sứ Zirconia lắp năm 2024', recordedBy: 'BS. CKI Nguyễn Minh Lan', recordedAt: '2026-12-10', chartVersion: 2 },
    { id: 'to-3', patientId: 'pt-0001', toothNumber: 36, surface: 'whole', condition: 'implant', recordKind: 'completed', note: 'Implant Straumann (mẫu) tích hợp tốt', recordedBy: 'BS. CKI Nguyễn Minh Lan', recordedAt: '2026-11-22', chartVersion: 2 },
    { id: 'to-4', patientId: 'pt-0001', toothNumber: 46, surface: 'whole', condition: 'root_canal', recordKind: 'existing', note: 'Đã điều trị tủy ổn định', recordedBy: 'BS. CKI Nguyễn Minh Lan', recordedAt: '2026-10-08', chartVersion: 1 },
    { id: 'to-5', patientId: 'pt-0001', toothNumber: 47, surface: 'whole', condition: 'planned', recordKind: 'proposed', note: 'Đề xuất mão sứ bảo vệ sau nội nha', recordedBy: 'BS. CKI Nguyễn Minh Lan', recordedAt: '2026-12-10', chartVersion: 2 },
    { id: 'to-6', patientId: 'pt-0001', toothNumber: 18, surface: 'whole', condition: 'missing', recordKind: 'existing', note: 'Mất răng khôn đã nhổ', recordedBy: 'BS. CKI Nguyễn Minh Lan', recordedAt: '2026-10-08', chartVersion: 1 },
    { id: 'to-7', patientId: 'pt-0001', toothNumber: 14, surface: 'M', condition: 'filling', recordKind: 'completed', note: 'Trám Composite mặt gần', recordedBy: 'BS. CKI Nguyễn Minh Lan', recordedAt: '2026-11-28', chartVersion: 2 },
    { id: 'to-8', patientId: 'pt-0002', toothNumber: 11, surface: 'B', condition: 'planned', recordKind: 'proposed', note: 'Đề xuất Veneer thẩm mỹ', recordedBy: 'BS. CKI Nguyễn Minh Lan', recordedAt: '2026-12-14', chartVersion: 1 },
    { id: 'to-9', patientId: 'pt-0001', toothNumber: 55, surface: 'O', condition: 'caries', recordKind: 'observation', note: 'Dữ liệu minh họa răng sữa (hàm hỗn hợp)', recordedBy: 'BS. CKI Nguyễn Minh Lan', recordedAt: '2026-12-10', chartVersion: 2 },
  ];

  // Medical records (EHR with signed record + amendment history)
  const medicalRecords: MedicalRecord[] = [
    {
      id: 'mr-001',
      organizationId: 'org-01',
      patientId: 'pt-0001',
      practitionerId: 'dr-001',
      encounterDate: '2026-12-10',
      diagnosisCode: 'K02.1',
      diagnosisText: 'Sâu ngà răng 16 (mã tham khảo ICD-10)',
      chiefComplaint: 'Ê buốt nhẹ khi uống nước lạnh bên phải hàm trên',
      clinicalNotes: 'Khám thấy sang thương sâu mặt nhai R16, không lung lay, gõ không đau. Giải thích rõ 2 phương án trám bảo tồn hoặc theo dõi.',
      prescriptionSummary: 'Không kê kháng sinh. Dung dịch súc miệng Fluor 0.05% buổi tối.',
      signed: true,
      signedBy: 'BS. CKI Nguyễn Minh Lan (Demo)',
      signedAt: '2026-12-10T10:25:00+07:00',
      version: 2,
      amendments: [
        {
          id: 'am-001',
          amendedBy: 'BS. CKI Nguyễn Minh Lan (Demo)',
          amendedAt: '2026-12-11T09:15:00+07:00',
          reason: 'Bổ sung lưu ý dị ứng đã xác minh với bệnh nhân',
          note: 'Ghi nhận tiền sử dị ứng Penicillin (mẫu) để tránh kê đơn nhóm Beta-lactam.',
        },
      ],
    },
    {
      id: 'mr-002',
      organizationId: 'org-01',
      patientId: 'pt-0001',
      practitionerId: 'dr-001',
      encounterDate: '2026-11-22',
      diagnosisCode: 'K08.1',
      diagnosisText: 'Tái khám sau phục hình Implant R36',
      chiefComplaint: 'Tái khám định kỳ không đau',
      clinicalNotes: 'Mô nướu hồng săn chắc, khớp cắn cân bằng, bệnh nhân vệ sinh tốt.',
      prescriptionSummary: 'Tiếp tục vệ sinh chỉ nha khoa & tăm nước.',
      signed: false,
      version: 1,
      amendments: [],
    },
  ];

  // 500 Treatment Plans (SMP05 Section 13)
  const treatmentPlans: TreatmentPlan[] = Array.from({ length: 500 }, (_, i) => {
    const pt = patients[i % patients.length];
    const br = branches.find((b) => b.id === pt.branchId) || branches[0];
    const dr = practitioners[i % practitioners.length];
    const srv1 = DENTAL_SERVICES[i % DENTAL_SERVICES.length];
    const srv2 = DENTAL_SERVICES[(i + 2) % DENTAL_SERVICES.length];
    return {
      id: `tp-${String(i + 1).padStart(4, '0')}`,
      organizationId: br.organizationId,
      branchId: br.id,
      patientId: pt.id,
      practitionerId: dr.id,
      title: i === 0 ? 'Phác đồ phục hồi & dự phòng hàm phải (Mẫu)' : `Kế hoạch ${srv1.nameVi} #${i + 1}`,
      version: i === 0 ? 2 : 1,
      status: i === 0 ? 'presented' : localPick(['draft', 'presented', 'approved', 'in_progress', 'completed']),
      consentSigned: i !== 0 && localRng() > 0.35,
      consentSignedAt: i !== 0 ? '2026-12-02' : undefined,
      depositRequiredVnd: Math.round((srv1.priceMinVnd * 0.3) / 100000) * 100000,
      installmentMonths: i % 3 === 0 ? 12 : 0,
      items: [
        { id: `ti-${i}-1`, toothNumber: 16, serviceId: srv1.id, title: srv1.nameVi, stage: 1, optionGroup: 'standard', unitPriceVnd: srv1.priceMinVnd, discountVnd: 0, status: i === 0 ? 'proposed' : 'approved' },
        { id: `ti-${i}-2`, toothNumber: 47, serviceId: srv2.id, title: srv2.nameVi, stage: 2, optionGroup: 'premium', unitPriceVnd: srv2.priceMinVnd, discountVnd: Math.round(srv2.priceMinVnd * 0.05), status: 'proposed' },
      ],
      createdAt: `2026-${String(localRandInt(1, 12)).padStart(2, '0')}-${String(localRandInt(1, 26)).padStart(2, '0')}`,
    };
  });

  // Medical imaging assets (explicit non-diagnostic demo notice)
  const medicalImages: MedicalImageAsset[] = [
    { id: 'img-01', patientId: 'pt-0001', kind: 'panoramic', title: 'Phim toàn cảnh Panorama (Mẫu)', capturedAt: '2026-12-10', modality: 'OPG / DICOM', dicomStudyUid: '1.2.840.99999.20261210.001', consentForSharing: false, annotations: ['Theo dõi R16 mặt nhai', 'Implant R36 ổn định'], imageRef: IMG_SUITE },
    { id: 'img-02', patientId: 'pt-0001', kind: 'before', title: 'Ảnh trong miệng — Trước phục hình (Mẫu)', capturedAt: '2026-10-02', modality: 'Intraoral Photo', consentForSharing: false, annotations: ['Màu răng tham chiếu A2'], imageRef: IMG_LAB },
    { id: 'img-03', patientId: 'pt-0001', kind: 'after', title: 'Ảnh trong miệng — Sau phục hình (Mẫu)', capturedAt: '2026-11-28', modality: 'Intraoral Photo', consentForSharing: false, annotations: ['Khớp cắn hài hòa'], imageRef: IMG_HERO },
  ];

  // 600 Invoices + 12-month financial series derived deterministically
  const invoices: Invoice[] = Array.from({ length: 600 }, (_, i) => {
    const pt = patients[i % patients.length];
    const br = branches.find((b) => b.id === pt.branchId) || branches[0];
    const dr = practitioners[i % practitioners.length];
    const srv = DENTAL_SERVICES[i % DENTAL_SERVICES.length];
    const month = (i % 12) + 1;
    const subtotal = srv.priceMinVnd;
    const discount = i % 5 === 0 ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal - discount;
    const status: Invoice['status'] = i === 0 ? 'partial' : localPick(['paid', 'paid', 'paid', 'partial', 'unpaid', 'refunded']);
    const paid = status === 'paid' ? total : status === 'partial' ? Math.round(total * 0.5) : 0;
    return {
      id: `inv-${String(i + 1).padStart(4, '0')}`,
      code: `HD26-${String(10001 + i)}`,
      organizationId: br.organizationId,
      branchId: br.id,
      patientId: pt.id,
      practitionerId: dr.id,
      serviceId: srv.id,
      treatmentPlanId: i < 500 ? treatmentPlans[i].id : undefined,
      issueDate: `2026-${String(month).padStart(2, '0')}-${String(localRandInt(1, 26)).padStart(2, '0')}`,
      subtotalVnd: subtotal,
      discountVnd: discount,
      taxVnd: 0,
      totalVnd: total,
      paidVnd: paid,
      status,
      paymentMethod: localPick(['cash', 'bank_transfer', 'card', 'payos_sim', 'installment']),
      immutableRef: `SHA256-DEMO-${String(100000 + i)}`,
    };
  });

  // Derive 12-month financial series from actual invoices
  const financialSeries: MonthlyFinancialPoint[] = Array.from({ length: 12 }, (_, mIdx) => {
    const mStr = String(mIdx + 1).padStart(2, '0');
    const monthInvoices = invoices.filter((inv) => inv.issueDate.startsWith(`2026-${mStr}`));
    const revenue = monthInvoices.reduce((acc, inv) => acc + inv.paidVnd, 0);
    const expense = Math.round(revenue * (0.58 + (mIdx % 3) * 0.03));
    return {
      month: `T${mIdx + 1}`,
      revenueVnd: revenue,
      expenseVnd: expense,
      profitVnd: revenue - expense,
      appointmentsCount: appointments.filter((a) => a.date.startsWith(`2026-${mStr}`)).length,
      newPatients: 65 + mIdx * 4,
    };
  });

  // 20 Dental Laboratories (SMP05 Section 13)
  const labs = Array.from({ length: 20 }, (_, i) => ({
    id: `lab-${String(i + 1).padStart(2, '0')}`,
    name: i === 0 ? 'DENHUB Precision Lab HCM (Demo)' : `Labo Nha khoa Mẫu ${i + 1} (Demo)`,
    city: CITIES[i % CITIES.length].city,
    specialties: ['Zirconia CAD/CAM', 'Emax Veneer', 'Implant Abutment', 'Aligner'].slice(0, localRandInt(2, 4)),
    isDemo: true as const,
  }));

  // 30 Suppliers (SMP05 Section 13)
  const suppliers = Array.from({ length: 30 }, (_, i) => ({
    id: `sup-${String(i + 1).padStart(2, '0')}`,
    name: i === 0 ? 'MedDent Supplies Việt Nam (Demo)' : `Nhà cung cấp Vật tư Mẫu ${i + 1} (Demo)`,
    city: CITIES[i % CITIES.length].city,
    verified: i < 24,
    isDemo: true as const,
  }));

  // Inventory lots with FEFO expiry dates (expanded across branches/warehouses)
  const inventoryLots: InventoryLot[] = [
    { id: 'lot-01', organizationId: 'org-01', branchId: 'br-01', sku: 'MAT-COMP-A2', name: 'Composite Nano A2 (4g)', category: 'material', warehouse: 'Kho trung tâm Q1', lotNumber: 'LN26A2-09', expiryDate: '2027-01-25', quantity: 14, minLevel: 10, unit: 'ống', unitCostVnd: 580000, supplierId: 'sup-01', recalled: false },
    { id: 'lot-02', organizationId: 'org-01', branchId: 'br-01', sku: 'MAT-COMP-A2', name: 'Composite Nano A2 (4g)', category: 'material', warehouse: 'Kho trung tâm Q1', lotNumber: 'LN26A2-18', expiryDate: '2028-04-12', quantity: 40, minLevel: 10, unit: 'ống', unitCostVnd: 590000, supplierId: 'sup-01', recalled: false },
    { id: 'lot-03', organizationId: 'org-01', branchId: 'br-01', sku: 'IMP-STR-41', name: 'Trụ Implant Ti-Zr Ø4.1×10mm (mẫu)', category: 'implant', warehouse: 'Tủ phẫu thuật Q1', lotNumber: 'IMP-2026-883', expiryDate: '2029-09-01', quantity: 6, minLevel: 8, unit: 'bộ', unitCostVnd: 4200000, supplierId: 'sup-02', recalled: false },
    { id: 'lot-04', organizationId: 'org-01', branchId: 'br-01', sku: 'CON-GLOVE-S', name: 'Găng tay Nitrile y tế size S', category: 'consumable', warehouse: 'Kho trung tâm Q1', lotNumber: 'GL-2603-A', expiryDate: '2027-03-10', quantity: 22, minLevel: 30, unit: 'hộp', unitCostVnd: 95000, supplierId: 'sup-03', recalled: false },
    { id: 'lot-05', organizationId: 'org-01', branchId: 'br-01', sku: 'ANE-ARTI-4', name: 'Thuốc tê Articaine 4% (mẫu)', category: 'medicine', warehouse: 'Tủ thuốc Q1', lotNumber: 'AR-2511-R', expiryDate: '2027-02-05', quantity: 9, minLevel: 15, unit: 'vỉ', unitCostVnd: 320000, supplierId: 'sup-01', recalled: true },
    { id: 'lot-06', organizationId: 'org-01', branchId: 'br-01', sku: 'INS-BUR-DIA', name: 'Mũi khoan kim cương chuẩn bị cùi', category: 'instrument', warehouse: 'Kho vô trùng Q1', lotNumber: 'BD-2608', expiryDate: '2030-12-31', quantity: 35, minLevel: 12, unit: 'cây', unitCostVnd: 110000, supplierId: 'sup-04', recalled: false },
    { id: 'lot-07', organizationId: 'org-01', branchId: 'br-01', sku: 'MAT-BOND-8G', name: 'Keo dán men ngà thế hệ 8', category: 'material', warehouse: 'Kho trung tâm Q1', lotNumber: 'BD8-2605', expiryDate: '2027-07-18', quantity: 11, minLevel: 12, unit: 'lọ', unitCostVnd: 890000, supplierId: 'sup-05', recalled: false },
    { id: 'lot-08', organizationId: 'org-01', branchId: 'br-02', sku: 'CON-MASK-4L', name: 'Khẩu trang y tế 4 lớp', category: 'consumable', warehouse: 'Kho chi nhánh Q3', lotNumber: 'MK-2611', expiryDate: '2028-02-28', quantity: 80, minLevel: 40, unit: 'hộp', unitCostVnd: 45000, supplierId: 'sup-06', recalled: false },
    { id: 'lot-09', organizationId: 'org-01', branchId: 'br-01', sku: 'MAT-SIL-PUT', name: 'Cao su lấy dấu Silicone Putty', category: 'material', warehouse: 'Kho trung tâm Q1', lotNumber: 'SL-2604', expiryDate: '2027-09-12', quantity: 18, minLevel: 10, unit: 'bộ', unitCostVnd: 740000, supplierId: 'sup-02', recalled: false },
    { id: 'lot-10', organizationId: 'org-01', branchId: 'br-01', sku: 'INS-FILE-PRO', name: 'Trâm máy nội nha NiTi', category: 'instrument', warehouse: 'Tủ nội nha Q1', lotNumber: 'NT-2607', expiryDate: '2029-11-30', quantity: 24, minLevel: 15, unit: 'vỉ', unitCostVnd: 460000, supplierId: 'sup-07', recalled: false },
    { id: 'lot-11', organizationId: 'org-01', branchId: 'br-01', sku: 'CON-FLUO-V', name: 'Vecni Fluor ngừa sâu răng trẻ em', category: 'consumable', warehouse: 'Phòng nhi Q1', lotNumber: 'FL-2602', expiryDate: '2027-05-05', quantity: 7, minLevel: 12, unit: 'hộp', unitCostVnd: 380000, supplierId: 'sup-08', recalled: false },
    { id: 'lot-12', organizationId: 'org-01', branchId: 'br-01', sku: 'MAT-CEM-RES', name: 'Xi măng gắn sứ Resin tự dán', category: 'material', warehouse: 'Kho phục hình Q1', lotNumber: 'CR-2609', expiryDate: '2028-08-20', quantity: 16, minLevel: 8, unit: 'ống', unitCostVnd: 1120000, supplierId: 'sup-01', recalled: false },
  ];

  const stockMovements: StockMovement[] = [
    { id: 'mv-1', lotId: 'lot-01', type: 'receipt', qtyDelta: 20, reason: 'Nhập hàng PO-2026-081', performedBy: 'Quản lý kho (Demo)', createdAt: '2026-11-18' },
    { id: 'mv-2', lotId: 'lot-01', type: 'issue_treatment', qtyDelta: -6, reason: 'Tiêu hao điều trị trám răng tháng 12', performedBy: 'Điều dưỡng (Demo)', createdAt: '2026-12-20' },
  ];

  // Equipment & Sterilization
  const equipment: EquipmentItem[] = [
    { id: 'eq-01', branchId: 'br-01', name: 'Nồi hấp tiệt trùng Autoclave Class B', category: 'Vô trùng', serialNumber: 'AC-B24-0018', warrantyUntil: '2028-06-30', lastMaintenance: '2026-11-15', nextMaintenance: '2027-02-15', status: 'operational', sterilizationVerifiedAt: '2026-12-26 07:45', downtimeHours: 0 },
    { id: 'eq-02', branchId: 'br-01', name: 'Máy chụp CBCT 3D (Mẫu)', category: 'Chẩn đoán hình ảnh', serialNumber: 'CBCT-25-9912', warrantyUntil: '2029-03-01', lastMaintenance: '2026-10-05', nextMaintenance: '2027-01-05', status: 'due_service', downtimeHours: 2 },
    { id: 'eq-03', branchId: 'br-01', name: 'Máy quét trong miệng 3D Scanner', category: 'Kỹ thuật số', serialNumber: 'IOS-26-4410', warrantyUntil: '2028-11-20', lastMaintenance: '2026-12-01', nextMaintenance: '2027-06-01', status: 'operational', sterilizationVerifiedAt: '2026-12-26 08:00', downtimeHours: 0 },
    { id: 'eq-04', branchId: 'br-01', name: 'Ghế điều trị nha khoa số 06', category: 'Ghế máy', serialNumber: 'CHR-23-0611', warrantyUntil: '2027-01-10', lastMaintenance: '2026-09-12', nextMaintenance: '2026-12-28', status: 'repair', downtimeHours: 14 },
  ];

  // Lab Orders (minimum necessary patient info only: patientCode, no full name/phone!)
  const labOrders: LabOrder[] = [
    { id: 'lo-01', code: 'LAB-2601', organizationId: 'org-01', branchId: 'br-01', labId: 'lab-01', patientCode: 'BN-260001', dentistName: 'BS. CKI Nguyễn Minh Lan', teeth: [26], restorationType: 'Mão Zirconia', material: 'Multilayer Zirconia', shade: 'A2', stlFileName: 'bn260001_u26_prep.stl', stage: 'cad_design', technician: 'KTV. Phạm Hùng', dueDate: '2026-12-30', priceVnd: 1600000, warrantyMonths: 60, notes: 'Chú ý tiếp xúc gần mặt xa R25.' },
    { id: 'lo-02', code: 'LAB-2602', organizationId: 'org-01', branchId: 'br-01', labId: 'lab-01', patientCode: 'BN-260002', dentistName: 'BS. CKI Nguyễn Minh Lan', teeth: [11, 21], restorationType: 'Veneer Emax', material: 'Lithium Disilicate', shade: 'BL3', stlFileName: 'bn260002_ant_veneer.stl', stage: 'qc_glaze', technician: 'KTV. Đỗ Mai', dueDate: '2026-12-28', priceVnd: 3800000, warrantyMonths: 60, notes: 'Độ trong rìa cắn tự nhiên.' },
    { id: 'lo-03', code: 'LAB-2603', organizationId: 'org-01', branchId: 'br-02', labId: 'lab-02', patientCode: 'BN-260015', dentistName: 'BS. Trần Quốc Dũng', teeth: [36], restorationType: 'Abutment + Crown', material: 'Ti-Base + Zirconia', shade: 'A3', stlFileName: 'bn260015_imp36.stl', stage: 'in_delivery', technician: 'KTV. Lê Anh', dueDate: '2026-12-27', priceVnd: 2400000, warrantyMonths: 60, notes: 'Kèm vít lục giác mô-men chuẩn.' },
    { id: 'lo-04', code: 'LAB-2604', organizationId: 'org-01', branchId: 'br-01', labId: 'lab-01', patientCode: 'BN-260028', dentistName: 'BS. CKI Nguyễn Minh Lan', teeth: [46], restorationType: 'Mão Zirconia', material: 'Full Zirconia', shade: 'A2', stage: 'received', technician: 'Chờ phân công', dueDate: '2027-01-03', priceVnd: 1500000, warrantyMonths: 60, notes: 'Mới nhận mẫu quét STL.' },
  ];

  // 500 Marketplace Products / Supplies (SMP05 Section 13)
  const mpCats: MarketplaceProduct['category'][] = ['equipment', 'materials', 'instruments', 'consumables', 'lab_service', 'oral_care', 'furniture', 'tech', 'training'];
  const mpNames: Record<MarketplaceProduct['category'], string[]> = {
    equipment: ['Đèn quang trùng hợp LED', 'Máy định vị chóp nội nha', 'Nồi hấp tiệt trùng Class B', 'Máy cạo vôi siêu âm'],
    materials: ['Composite Nano quang trùng hợp', 'Keo dán men ngà thế hệ 8', 'Vật liệu lấy dấu Silicone', 'Xi măng gắn sứ Resin'],
    instruments: ['Bộ gương khám thép không gỉ', 'Kềm nhổ răng hàm dưới', 'Nạo ngà nội nha chuẩn ISO', 'Tay khoan nhanh LED'],
    consumables: ['Găng tay Nitrile không bột', 'Khẩu trang y tế 4 lớp', 'Ly giấy nha khoa', 'Kim tiêm gây tê nha khoa'],
    lab_service: ['Gói mão sứ Zirconia B2B', 'Khay duy trì chỉnh nha 3D', 'Máng hướng dẫn phẫu thuật Implant'],
    oral_care: ['Bàn chải điện sóng âm', 'Máy tăm nước gia đình', 'Kem đánh răng ngừa nhạy cảm'],
    furniture: ['Ghế xoay bác sĩ công thái học', 'Tủ vật tư thép sơn tĩnh điện', 'Đèn trần phòng khám'],
    tech: ['Gói phần mềm quản lý lịch hẹn', 'Mô-đun chữ ký số phòng khám', 'Dịch vụ sao lưu dữ liệu'],
    training: ['Bộ giáo cụ mô hình hàm cấy ghép', 'Khóa workshop chỉnh nha thực hành'],
  };
  const marketplaceProducts: MarketplaceProduct[] = Array.from({ length: 500 }, (_, i) => {
    const cat = mpCats[i % mpCats.length];
    const sup = suppliers[i % suppliers.length];
    const baseName = mpNames[cat][i % mpNames[cat].length];
    const retail = cat === 'equipment' || cat === 'furniture' ? localRandInt(45, 280) * 100000 : localRandInt(2, 45) * 100000;
    return {
      id: `mp-${String(i + 1).padStart(3, '0')}`,
      supplierId: sup.id,
      supplierName: sup.name,
      sku: `DH-${cat.slice(0, 3).toUpperCase()}-${String(1001 + i)}`,
      name: `${baseName} · Mẫu ${i + 1}`,
      category: cat,
      retailPriceVnd: retail,
      b2bPriceVnd: Math.round(retail * 0.88),
      wholesaleMinQty: 10,
      wholesalePriceVnd: Math.round(retail * 0.78),
      stock: localRandInt(5, 180),
      regulated: cat === 'equipment' || cat === 'materials' || cat === 'instruments',
      verifiedSupplier: sup.verified,
      rating: Number((4.2 + localRng() * 0.75).toFixed(1)),
      unit: cat === 'consumables' ? 'hộp' : cat === 'equipment' ? 'máy' : 'bộ',
    };
  });

  // 50 Academy Courses (SMP05 Section 13)
  const courseTopics = [
    'Phục hình sứ tối thiểu xâm lấn',
    'Chẩn đoán hình ảnh CBCT ứng dụng',
    'Chỉnh nha khay trong suốt từ cơ bản đến nâng cao',
    'Kiểm soát nhiễm khuẩn chuẩn phòng khám hiện đại',
    'Nội nha vi phẫu an toàn',
    'Giao tiếp & lập kế hoạch điều trị minh bạch',
  ];
  const courses: CourseItem[] = Array.from({ length: 50 }, (_, i) => ({
    id: `crs-${String(i + 1).padStart(2, '0')}`,
    slug: `course-${i + 1}`,
    title: `${courseTopics[i % courseTopics.length]} — Khóa ${Math.floor(i / 6) + 1}`,
    instructor: practitioners[i % 25].name,
    provider: i % 2 === 0 ? 'Việt Dental Academy (Demo)' : 'DENHUB Education Hub (Demo)',
    format: localPick(['online', 'workshop', 'hybrid']),
    hours: localRandInt(4, 24),
    feeVnd: i % 4 === 0 ? 0 : localRandInt(8, 65) * 100000,
    level: localPick(['foundation', 'intermediate', 'advanced']),
    enrolledCount: localRandInt(32, 480),
    progressPct: i === 0 ? 60 : 0,
    enrolled: i === 0,
    completed: false,
    quizQuestion: {
      q: 'Nguyên tắc quan trọng nhất khi lập kế hoạch điều trị nha khoa là gì?',
      options: [
        'Tối ưu doanh thu trước khi khám',
        'Minh bạch chỉ định lâm sàng, phương án thay thế và có đồng thuận người bệnh',
        'Chỉ đưa một phương án đắt nhất',
      ],
      answerIndex: 1,
    },
    accredited: false,
    image: IMG_ACADEMY,
  }));

  // 100 Job Listings
  const jobRoles: JobListing['roleType'][] = ['dentist', 'assistant', 'lab_tech', 'admin', 'sales'];
  const jobTitles: Record<JobListing['roleType'], string> = {
    dentist: 'Bác sĩ Răng Hàm Mặt tổng quát / Chỉnh nha',
    assistant: 'Điều dưỡng / Trợ thủ nha khoa',
    lab_tech: 'Kỹ thuật viên thiết kế CAD/CAM Labo',
    admin: 'Quản lý vận hành chi nhánh phòng khám',
    sales: 'Chuyên viên kinh doanh thiết bị nha khoa',
  };
  const jobs: JobListing[] = Array.from({ length: 100 }, (_, i) => {
    const org = organizations[i % organizations.length];
    const rt = jobRoles[i % jobRoles.length];
    return {
      id: `job-${String(i + 1).padStart(3, '0')}`,
      organizationId: org.id,
      organizationName: org.name,
      title: `${jobTitles[rt]} — ${CITIES[i % CITIES.length].city}`,
      roleType: rt,
      city: CITIES[i % CITIES.length].city,
      salaryRange: rt === 'dentist' ? '25 – 60 triệu/tháng' : rt === 'admin' ? '18 – 30 triệu/tháng' : '9 – 18 triệu/tháng',
      employmentType: pick(['full_time', 'part_time', 'locum']),
      postedAt: `2026-12-${String(randInt(1, 25)).padStart(2, '0')}`,
    };
  });

  // Journal articles
  const articles: JournalArticle[] = [
    {
      id: 'art-1', slug: 'cham-soc-rang-mieng-gia-dinh', category: 'Dự phòng', readMin: 4, publishedAt: '2026-12-18', author: 'Ban Biên Tập Y Khoa (Demo)',
      titleVi: 'Lịch kiểm tra răng miệng định kỳ cho gia đình nhiều thế hệ',
      titleEn: 'Preventive Dental Checkup Schedule for Multi-Generation Families',
      summaryVi: 'Tổng hợp mốc khám khuyến nghị 6 tháng/lần cho trẻ em, người trưởng thành và người cao tuổi.',
      summaryEn: 'Recommended 6-month dental checkup cadence across children, adults, and seniors.',
      image: IMG_HERO,
    },
    {
      id: 'art-2', slug: 'hieu-dung-ve-implant', category: 'Implant', readMin: 5, publishedAt: '2026-12-12', author: 'BS. CKI Nguyễn Minh Lan (Demo)',
      titleVi: 'Quy trình cấy ghép Implant an toàn và ý nghĩa của việc truy xuất số lô trụ',
      titleEn: 'Safe Implant Workflows and Why Implant Lot Traceability Matters',
      summaryVi: 'Vì sao mỗi trụ Implant cần ghi nhận mã sản phẩm, số lô và lịch theo dõi tích hợp xương trong hồ sơ điện tử.',
      summaryEn: 'Why every implant requires product code, lot number, and healing follow-up in your dental record.',
      image: IMG_SUITE,
    },
    {
      id: 'art-3', slug: 'so-do-rang-fdi', category: 'Kiến thức', readMin: 3, publishedAt: '2026-12-05', author: 'DENHUB Editorial (Demo)',
      titleVi: 'Cách đọc sơ đồ đánh số răng FDI trên hồ sơ điều trị',
      titleEn: 'How to Read the FDI Tooth Numbering Chart in Your Treatment Plan',
      summaryVi: 'Hướng dẫn ngắn gọn giúp người bệnh dễ dàng hiểu vị trí răng 11–48 và phân biệt răng sữa 51–85.',
      summaryEn: 'A quick guide helping patients read permanent teeth 11–48 and primary teeth 51–85.',
      image: IMG_LAB,
    },
  ];

  // Insurance Claims (never auto-approved)
  const insuranceClaims: InsuranceClaim[] = [
    { id: 'clm-01', patientName: 'Trần Gia Huy (Mẫu)', providerName: 'Bảo Việt (Demo)', policyCode: 'BV-2026-8841', amountVnd: 1800000, status: 'under_review', submittedAt: '2026-12-19', reviewerNote: 'Chờ xác minh chứng từ hóa đơn gốc.' },
    { id: 'clm-02', patientName: 'Nguyễn Thị Mai (Mẫu)', providerName: 'PVI Care (Demo)', policyCode: 'PVI-2026-2210', amountVnd: 650000, status: 'submitted', submittedAt: '2026-12-22', reviewerNote: 'Mới tiếp nhận hồ sơ.' },
    { id: 'clm-03', patientName: 'Lê Minh Quân (Mẫu)', providerName: 'Liberty Health (Demo)', policyCode: 'LIB-2026-5509', amountVnd: 3200000, status: 'approved_manual', submittedAt: '2026-12-05', reviewerNote: 'Đã duyệt thủ công bởi chuyên viên bồi thường.' },
  ];

  // CRM Leads
  const crmLeads: CrmLead[] = [
    { id: 'ld-01', name: 'Phạm Thanh Vy (Mẫu)', phone: '0901 223 445', interest: 'Niềng răng khay trong suốt', source: 'Trang chủ DENHUB', stage: 'new', consentMarketing: true, createdAt: '2026-12-25' },
    { id: 'ld-02', name: 'Đặng Quốc Khoa (Mẫu)', phone: '0912 334 556', interest: 'Cấy ghép Implant đơn lẻ', source: 'Bản đồ nha khoa', stage: 'contacted', consentMarketing: true, createdAt: '2026-12-23' },
    { id: 'ld-03', name: 'Bùi Lan Anh (Mẫu)', phone: '0983 445 667', interest: 'Khám răng trẻ em', source: 'Chương trình gia đình', stage: 'booked', consentMarketing: false, createdAt: '2026-12-21' },
  ];

  // Specialty cases
  const orthoCases: OrthoCase[] = [
    { id: 'or-01', patientName: 'Trần Minh Châu (Mẫu)', modality: 'clear_aligner', currentTray: 12, totalTrays: 28, nextAdjustment: '2027-01-12', durationMonths: 14, milestone: 'Làm đều cung hàm dưới' },
    { id: 'or-02', patientName: 'Hoàng Đức Anh (Mẫu)', modality: 'ceramic_bracket', currentTray: 6, totalTrays: 18, nextAdjustment: '2027-01-08', durationMonths: 18, milestone: 'Đóng khoảng răng cửa' },
  ];

  const implantCases: ImplantCase[] = [
    { id: 'ic-01', patientName: 'Trần Gia Huy (Mẫu)', toothNumber: 36, brand: 'Straumann (mẫu)', lotNumber: 'IMP-2026-883', stage: 'crown_loaded', surgeryDate: '2026-06-14', warrantyYears: 10 },
    { id: 'ic-02', patientName: 'Nguyễn Văn Sơn (Mẫu)', toothNumber: 46, brand: 'Osstem (mẫu)', lotNumber: 'OST-2026-119', stage: 'osseointegration', surgeryDate: '2026-11-02', warrantyYears: 5 },
  ];

  const auditLogs: AuditLog[] = [
    { id: 'au-01', actor: 'BS. CKI Nguyễn Minh Lan (Demo)', role: 'dentist', tenantId: 'org-01', action: 'SIGN_EHR', entity: 'medical_record', entityId: 'mr-001', summary: 'Ký xác nhận hồ sơ khám R16 (phiên bản 1)', timestamp: '2026-12-10 10:25' },
    { id: 'au-02', actor: 'BS. CKI Nguyễn Minh Lan (Demo)', role: 'dentist', tenantId: 'org-01', action: 'AMEND_EHR', entity: 'medical_record', entityId: 'mr-001', summary: 'Thêm phụ lục cảnh báo dị ứng Penicillin', timestamp: '2026-12-11 09:15' },
    { id: 'au-03', actor: 'Hệ thống (Demo)', role: 'super_admin', tenantId: 'platform', action: 'SEED_INIT', entity: 'dataset', entityId: 'v1.0', summary: 'Khởi tạo dữ liệu mẫu tất định DENHUB V1.0', timestamp: '2026-12-26 08:00' },
  ];

  const demoAccounts: DemoAccount[] = [
    {
      id: 'acc-patient', userId: 'u-01', name: 'Trần Gia Huy (Mẫu)', email: 'patient@demo.denhub.local',
      roles: ['patient', 'family_manager'], activeRole: 'family_manager', organizationId: 'org-01', branchId: 'br-01', patientId: 'pt-0001', isDemo: true, titleKey: 'Bệnh nhân / Quản lý gia đình',
    },
    {
      id: 'acc-dentist', userId: 'u-02', name: 'BS. CKI Nguyễn Minh Lan (Demo)', email: 'dentist@demo.denhub.local',
      roles: ['dentist', 'instructor'], activeRole: 'dentist', organizationId: 'org-01', branchId: 'br-01', isDemo: true, titleKey: 'Bác sĩ điều trị / Giảng viên',
    },
    {
      id: 'acc-clinic', userId: 'u-03', name: 'Phạm Minh Tuấn (Demo)', email: 'clinic@demo.denhub.local',
      roles: ['clinic_manager', 'receptionist', 'inventory_manager', 'accountant'], activeRole: 'clinic_manager', organizationId: 'org-01', branchId: 'br-01', isDemo: true, titleKey: 'Quản lý phòng khám / Kho / Tài chính',
    },
    {
      id: 'acc-lab', userId: 'u-04', name: 'KTV. Phạm Hùng (Demo)', email: 'lab@demo.denhub.local',
      roles: ['lab_manager', 'lab_technician'], activeRole: 'lab_manager', organizationId: 'org-11', branchId: 'br-06', labId: 'lab-01', isDemo: true, titleKey: 'Quản lý Labo Nha khoa',
    },
    {
      id: 'acc-supplier', userId: 'u-05', name: 'Đỗ Thu Trang (Demo)', email: 'supplier@demo.denhub.local',
      roles: ['supplier', 'marketplace_seller'], activeRole: 'supplier', organizationId: 'org-03', branchId: 'br-07', supplierId: 'sup-01', isDemo: true, titleKey: 'Nhà cung cấp / Marketplace',
    },
    {
      id: 'acc-admin', userId: 'u-06', name: 'Quản trị viên DENHUB (Demo)', email: 'admin@demo.denhub.local',
      roles: ['super_admin', 'platform_admin', 'chain_admin', 'insurance_partner'], activeRole: 'super_admin', organizationId: null, branchId: null, isDemo: true, titleKey: 'Siêu quản trị nền tảng / Chuỗi',
    },
  ];

  return {
    organizations,
    branches,
    practitioners,
    services: ALL_DENTAL_SERVICES,
    patients,
    chairs,
    appointments,
    toothObservations,
    medicalRecords,
    treatmentPlans,
    medicalImages,
    invoices,
    financialSeries,
    inventoryLots,
    stockMovements,
    equipment,
    labOrders,
    marketplaceProducts,
    courses,
    jobs,
    articles,
    insuranceClaims,
    crmLeads,
    orthoCases,
    implantCases,
    auditLogs,
    demoAccounts,
    labs,
    suppliers,
    notifications: [
      {
        id: 'nt-01',
        channel: 'in_app',
        category: 'appointment',
        title: 'Nhắc lịch tái khám định kỳ',
        body: 'Lịch hẹn mẫu ngày 26/12/2026 tại Oris Dental Quận 1. Vui lòng đến trước 10 phút.',
        recipient: 'Trần Gia Huy (Mẫu)',
        read: false,
        privacySanitized: true,
        createdAt: '2026-12-26 07:30',
      },
      {
        id: 'nt-02',
        channel: 'email_sim',
        category: 'payment',
        title: 'Xác nhận thanh toán mô phỏng',
        body: 'Hóa đơn HD26-10001 đã ghi nhận thanh toán một phần. Chi tiết nằm trong cổng bảo mật.',
        recipient: 'patient@demo.denhub.local',
        read: false,
        privacySanitized: true,
        createdAt: '2026-12-26 08:15',
      },
      {
        id: 'nt-03',
        channel: 'in_app',
        category: 'lab',
        title: 'Cập nhật tiến độ Labo LAB-2602',
        body: 'Đơn mã bệnh nhân BN-260002 đã chuyển sang công đoạn kiểm định QC / Nướng sứ.',
        recipient: 'BS. CKI Nguyễn Minh Lan (Demo)',
        read: true,
        privacySanitized: true,
        createdAt: '2026-12-25 16:40',
      },
      {
        id: 'nt-04',
        channel: 'sms_sim',
        category: 'system',
        title: 'Cảnh báo lô vật tư cần kiểm tra',
        body: 'Lô AR-2511-R đang gắn cờ thu hồi (Recall) và đã tự động khóa xuất kho.',
        recipient: 'Quản lý kho (Demo)',
        read: false,
        privacySanitized: true,
        createdAt: '2026-12-25 09:05',
      },
    ],
    reviews: [
      {
        id: 'rv-01',
        targetType: 'branch',
        targetId: 'br-01',
        authorLabel: 'Người bệnh ẩn danh (Mẫu)',
        rating: 5,
        comment: 'Quy trình đặt lịch rõ ràng, không phải chờ lâu và báo giá dự toán minh bạch trước khi làm.',
        verifiedVisit: true,
        status: 'approved',
        createdAt: '2026-12-18',
      },
      {
        id: 'rv-02',
        targetType: 'branch',
        targetId: 'br-01',
        authorLabel: 'Phụ huynh bé M.C (Mẫu)',
        rating: 5,
        comment: 'Bác sĩ giải thích nhẹ nhàng trên sơ đồ răng FDI giúp cả nhà dễ hiểu kế hoạch theo dõi.',
        verifiedVisit: true,
        status: 'approved',
        createdAt: '2026-12-10',
      },
      {
        id: 'rv-03',
        targetType: 'practitioner',
        targetId: 'dr-001',
        authorLabel: 'Trần G.H (Mẫu)',
        rating: 5,
        comment: 'BS. Lan tư vấn bảo tồn răng rất kỹ, đưa ra cả hai phương án và để bệnh nhân tự cân nhắc.',
        verifiedVisit: true,
        status: 'approved',
        createdAt: '2026-12-12',
      },
      {
        id: 'rv-04',
        targetType: 'branch',
        targetId: 'br-02',
        authorLabel: 'Khách hàng vãng lai (Mẫu)',
        rating: 3,
        comment: 'Nội dung cần kiểm duyệt: xin bổ sung hướng dẫn bãi đỗ xe ô tô tại chi nhánh.',
        verifiedVisit: false,
        status: 'pending',
        createdAt: '2026-12-24',
      },
    ],
    branchTransfers: [
      {
        id: 'trf-01',
        code: 'TR-2026-011',
        fromBranchId: 'br-01',
        toBranchId: 'br-02',
        sku: 'MAT-COMP-A2',
        itemName: 'Composite Nano A2 (4g)',
        quantity: 6,
        unit: 'ống',
        status: 'in_transit',
        createdAt: '2026-12-24',
      },
      {
        id: 'trf-02',
        code: 'TR-2026-012',
        fromBranchId: 'br-01',
        toBranchId: 'br-03',
        sku: 'CON-GLOVE-S',
        itemName: 'Găng tay Nitrile y tế size S',
        quantity: 10,
        unit: 'hộp',
        status: 'requested',
        createdAt: '2026-12-26',
      },
    ],
    domainEvents: [
      {
        id: 'ev-001',
        name: 'AppointmentConfirmed',
        idempotencyKey: 'EVT-APT-0001',
        entityType: 'appointment',
        entityId: 'apt-0001',
        summary: 'Xác nhận lịch hẹn mẫu ngày 26/12/2026 lúc 08:30',
        status: 'processed',
        attempts: 1,
        timestamp: '2026-12-26 07:10:00',
      },
      {
        id: 'ev-002',
        name: 'TreatmentPlanApproved',
        idempotencyKey: 'EVT-TP-0002',
        entityType: 'treatment_plan',
        entityId: 'tp-0002',
        summary: 'Đồng thuận điện tử cho kế hoạch điều trị #2',
        status: 'processed',
        attempts: 1,
        timestamp: '2026-12-26 08:05:12',
      },
      {
        id: 'ev-003',
        name: 'PaymentConfirmed',
        idempotencyKey: 'EVT-INV-10001',
        entityType: 'invoice',
        entityId: 'inv-0001',
        summary: 'Ghi nhận thanh toán một phần hóa đơn HD26-10001',
        status: 'processed',
        attempts: 1,
        timestamp: '2026-12-26 08:22:30',
      },
    ],
  };
}
