import type { Locale } from '../types/denhub';
import type { GeoDentistSummary, GeoEntity, GeoLayerCategory, GeoVerificationRequest } from '../types/geo';
import { IMG_ACADEMY, IMG_DENTIST, IMG_HERO, IMG_LAB, IMG_SUITE } from './seedData';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(9021077);
const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];
const randInt = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;

const REGIONS = [
  { city: 'TP. Hồ Chí Minh', lat: 10.7769, lng: 106.7009, spread: 0.14, districts: ['Quận 1', 'Quận 3', 'Quận 5', 'Quận 7', 'Bình Thạnh', 'Phú Nhuận', 'Thủ Đức', 'Tân Bình', 'Gò Vấp'] },
  { city: 'Hà Nội', lat: 21.0285, lng: 105.8542, spread: 0.11, districts: ['Ba Đình', 'Hoàn Kiếm', 'Cầu Giấy', 'Đống Đa', 'Hai Bà Trưng', 'Thanh Xuân', 'Tây Hồ'] },
  { city: 'Đà Nẵng', lat: 16.0544, lng: 108.2022, spread: 0.06, districts: ['Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Ngũ Hành Sơn'] },
  { city: 'Cần Thơ', lat: 10.0452, lng: 105.7469, spread: 0.05, districts: ['Ninh Kiều', 'Cái Răng', 'Bình Thủy'] },
  { city: 'Hải Phòng', lat: 20.8449, lng: 106.6881, spread: 0.05, districts: ['Hồng Bàng', 'Ngô Quyền', 'Lê Chân'] },
  { city: 'Nha Trang', lat: 12.2388, lng: 109.1967, spread: 0.04, districts: ['Lộc Thọ', 'Vĩnh Hải', 'Phước Hải'] },
  { city: 'Huế', lat: 16.4637, lng: 107.5909, spread: 0.04, districts: ['Phú Hội', 'Vĩnh Ninh', 'Phường Đúc'] },
  { city: 'Bình Dương', lat: 10.9804, lng: 106.6519, spread: 0.06, districts: ['Thủ Dầu Một', 'Thuận An', 'Dĩ An'] },
  { city: 'Biên Hòa', lat: 10.9574, lng: 106.8426, spread: 0.05, districts: ['Tân Mai', 'Trung Dũng', 'Thống Nhất'] },
  { city: 'Vũng Tàu', lat: 10.346, lng: 107.0843, spread: 0.04, districts: ['Phường 1', 'Phường 2', 'Thắng Tam'] },
];

const STREETS = ['Nguyễn Huệ', 'Lê Lợi', 'Hai Bà Trưng', 'Trần Hưng Đạo', 'Nguyễn Thị Minh Khai', 'Cầu Giấy', 'Láng Hạ', 'Bạch Đằng', 'Nguyễn Văn Linh', '30 Tháng 4'];
const CLINIC_BRANDS = ['Oris Dental', 'An Tâm Smile', 'Minh Đức Dental', 'Gia Đình Việt', 'Đông Nam RHM', 'Saigon Implant', 'Hanoi Ortho', 'Sông Hàn Dental', 'Nam Phương Smile', 'Nụ Cười Xanh', 'Đại Việt Dental', 'Bạch Kim Ceramic'];
const AMENITIES = ['Bãi đậu xe ô tô', 'Phòng chờ trẻ em', 'Lối đi xe lăn', 'Wifi miễn phí', 'Thanh toán QR / Thẻ', 'Phòng vô trùng tách biệt'];
const INSURANCES = ['Bảo Việt (Demo)', 'PVI Care (Demo)', 'Liberty Health (Demo)', 'PTI (Demo)'];
const SPEC_LIST = ['general', 'preventive', 'orthodontics', 'implant', 'prosthodontics', 'endodontics', 'periodontics', 'pediatric', 'oral_surgery', 'cosmetic'];
const LAST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Vũ', 'Đặng', 'Bùi', 'Đỗ'];
const MID_NAMES = ['Minh', 'Quốc', 'Thanh', 'Thị', 'Ngọc', 'Hoàng', 'Gia', 'Đức', 'Lan', 'Thu'];
const FIRST_NAMES = ['An', 'Bình', 'Châu', 'Dũng', 'Hà', 'Hải', 'Hùng', 'Hương', 'Khoa', 'Linh', 'Mai', 'Nam', 'Phúc', 'Quân', 'Tâm', 'Trang', 'Vy'];

export interface GeoDataset {
  entities: GeoEntity[];
  dentists: GeoDentistSummary[];
  verificationRequests: GeoVerificationRequest[];
}

export function buildGeoDataset(): GeoDataset {
  const entities: GeoEntity[] = [];
  const clinicCategories: GeoLayerCategory[] = [
    'clinic',
    'clinic',
    'chain_branch',
    'hospital',
    'dentist_office',
    'orthodontics',
    'implant',
    'pediatric',
    'cosmetic',
    'emergency',
    'insurance_partner',
    'dental_tourism',
  ];

  // 150 fictional dental clinic / specialist / hospital / emergency locations
  for (let i = 0; i < 150; i++) {
    const reg = i < 45 ? REGIONS[0] : i < 80 ? REGIONS[1] : i < 100 ? REGIONS[2] : i < 115 ? REGIONS[3] : i < 128 ? REGIONS[4] : REGIONS[i % REGIONS.length];
    const dist = pick(reg.districts);
    const primaryCat: GeoLayerCategory = i === 0 ? 'clinic' : i % 15 === 0 ? 'emergency' : clinicCategories[i % clinicCategories.length];
    const secondary: GeoLayerCategory[] = [];
    if (i % 3 === 0) secondary.push('insurance_partner');
    if (i % 4 === 0) secondary.push('dental_tourism');
    if (i % 5 === 0) secondary.push('pediatric');
    if (i % 6 === 0) secondary.push('orthodontics');
    if (i % 7 === 0) secondary.push('implant');

    const minPrice = i % 4 === 0 ? 250000 : i % 3 === 0 ? 450000 : 800000;
    const maxPrice = minPrice * randInt(4, 15);
    const priceBand: '$' | '$$' | '$$$' = minPrice <= 300000 ? '$' : minPrice <= 500000 ? '$$' : '$$$';
    const langs: Locale[] = ['vi'];
    if (i % 2 === 0) langs.push('en');
    if (i % 5 === 0) langs.push('ja');
    if (i % 7 === 0) langs.push('ko');
    if (i % 9 === 0) langs.push('zh-CN');

    const verified = i % 11 !== 0;
    const lat = Number((reg.lat + (rng() - 0.5) * reg.spread).toFixed(5));
    const lng = Number((reg.lng + (rng() - 0.5) * reg.spread).toFixed(5));

    entities.push({
      id: `geo-cl-${String(i + 1).padStart(3, '0')}`,
      organizationId: `org-${String((i % 12) + 1).padStart(2, '0')}`,
      branchId: i < 30 ? `br-${String(i + 1).padStart(2, '0')}` : `br-${String((i % 30) + 1).padStart(2, '0')}`,
      slug: `org-${(i % 12) + 1}-branch-${(i % 30) + 1}`,
      name: i === 0 ? 'Oris Dental Flagship Quận 1 (Demo)' : `${CLINIC_BRANDS[i % CLINIC_BRANDS.length]} · ${dist} (Demo #${i + 1})`,
      category: primaryCat,
      secondaryCategories: Array.from(new Set(secondary)),
      city: reg.city,
      district: dist,
      address: `${randInt(10, 480)} ${pick(STREETS)}, ${dist}, ${reg.city}`,
      lat,
      lng,
      phone: `028 7301 ${String(1000 + i).slice(-4)}`,
      openingHours: primaryCat === 'emergency' ? '00:00 – 23:59 (24/7)' : '08:00 – 20:00',
      openToday: i % 14 !== 0,
      open24h: primaryCat === 'emergency',
      verified,
      verificationStatus: verified ? 'verified' : i % 22 === 0 ? 'pending' : 'unverified',
      sponsored: i === 0 || i === 4 || i === 12,
      specialties: Array.from(new Set(['general', SPEC_LIST[i % SPEC_LIST.length], SPEC_LIST[(i + 3) % SPEC_LIST.length]])),
      treatmentCategories: ['Khám dự phòng', primaryCat === 'orthodontics' ? 'Chỉnh nha' : primaryCat === 'implant' ? 'Implant' : 'Phục hình'],
      indicativePriceMinVnd: minPrice,
      indicativePriceMaxVnd: maxPrice,
      priceBand,
      rating: Number((4.2 + rng() * 0.78).toFixed(1)),
      reviewCount: randInt(28, 720),
      supportedLanguages: langs,
      insuranceAccepted: i % 3 === 0 ? INSURANCES.slice(0, randInt(1, 3)) : [],
      hasParking: i % 2 === 0,
      wheelchairAccessible: i % 3 !== 0,
      hasPediatricServices: primaryCat === 'pediatric' || i % 4 === 0,
      dentalTourismReady: i % 4 === 0,
      hasPromotion: i % 5 === 0,
      promotionTitle: i % 5 === 0 ? 'Gói khám & lấy cao răng dự phòng gia đình (mẫu)' : undefined,
      nearbyAmenities: AMENITIES.slice(0, randInt(2, 4)),
      chairCount: randInt(4, 14),
      image: i % 3 === 0 ? IMG_HERO : i % 3 === 1 ? IMG_SUITE : IMG_DENTIST,
      isDemo: true,
    });
  }

  // 30 Dental Laboratories
  for (let i = 0; i < 30; i++) {
    const reg = REGIONS[i % REGIONS.length];
    const dist = pick(reg.districts);
    entities.push({
      id: `geo-lab-${String(i + 1).padStart(3, '0')}`,
      organizationId: 'org-11',
      slug: `lab-${i + 1}`,
      name: i === 0 ? 'DENHUB Precision Lab HCM (Demo)' : `Labo Răng Sứ Mẫu ${i + 1} · ${reg.city} (Demo)`,
      category: 'lab',
      secondaryCategories: [],
      city: reg.city,
      district: dist,
      address: `${randInt(10, 290)} ${pick(STREETS)}, ${dist}, ${reg.city}`,
      lat: Number((reg.lat + (rng() - 0.5) * reg.spread).toFixed(5)),
      lng: Number((reg.lng + (rng() - 0.5) * reg.spread).toFixed(5)),
      phone: `028 7302 ${String(2000 + i).slice(-4)}`,
      openingHours: '07:30 – 19:00',
      openToday: true,
      open24h: false,
      verified: i < 24,
      verificationStatus: i < 24 ? 'verified' : 'pending',
      sponsored: false,
      specialties: ['prosthodontics', 'implant'],
      treatmentCategories: ['Zirconia CAD/CAM', 'Veneer Emax'],
      indicativePriceMinVnd: 1200000,
      indicativePriceMaxVnd: 3800000,
      priceBand: '$$',
      rating: Number((4.4 + rng() * 0.5).toFixed(1)),
      reviewCount: randInt(15, 190),
      supportedLanguages: ['vi', 'en'],
      insuranceAccepted: [],
      hasParking: true,
      wheelchairAccessible: true,
      hasPediatricServices: false,
      dentalTourismReady: false,
      hasPromotion: false,
      nearbyAmenities: ['Nhận mẫu STL 24/7', 'Giao nhận nội thành'],
      chairCount: 0,
      image: IMG_LAB,
      isDemo: true,
    });
  }

  // 50 Equipment & Material Suppliers
  for (let i = 0; i < 50; i++) {
    const reg = REGIONS[i % REGIONS.length];
    const dist = pick(reg.districts);
    entities.push({
      id: `geo-sup-${String(i + 1).padStart(3, '0')}`,
      organizationId: 'org-03',
      slug: `supplier-${i + 1}`,
      name: i === 0 ? 'MedDent Supplies Việt Nam (Demo)' : `Nhà cung cấp Thiết bị Mẫu ${i + 1} (Demo)`,
      category: 'supplier',
      secondaryCategories: [],
      city: reg.city,
      district: dist,
      address: `${randInt(10, 290)} ${pick(STREETS)}, ${dist}, ${reg.city}`,
      lat: Number((reg.lat + (rng() - 0.5) * reg.spread).toFixed(5)),
      lng: Number((reg.lng + (rng() - 0.5) * reg.spread).toFixed(5)),
      phone: `028 7303 ${String(3000 + i).slice(-4)}`,
      openingHours: '08:00 – 17:30',
      openToday: true,
      open24h: false,
      verified: i < 40,
      verificationStatus: i < 40 ? 'verified' : 'unverified',
      sponsored: i === 0,
      specialties: ['general'],
      treatmentCategories: ['Vật liệu', 'Thiết bị B2B'],
      indicativePriceMinVnd: 150000,
      indicativePriceMaxVnd: 150000000,
      priceBand: '$$',
      rating: Number((4.3 + rng() * 0.6).toFixed(1)),
      reviewCount: randInt(12, 160),
      supportedLanguages: ['vi', 'en'],
      insuranceAccepted: [],
      hasParking: true,
      wheelchairAccessible: true,
      hasPediatricServices: false,
      dentalTourismReady: false,
      hasPromotion: i % 4 === 0,
      promotionTitle: i % 4 === 0 ? 'Chiết khấu sỉ B2B vật tư tiêu hao' : undefined,
      nearbyAmenities: ['Kho vận B2B', 'Hỗ trợ kỹ thuật'],
      chairCount: 0,
      image: IMG_SUITE,
      isDemo: true,
    });
  }

  // 20 Training Centers / Academies
  for (let i = 0; i < 20; i++) {
    const reg = REGIONS[i % 7];
    const dist = pick(reg.districts);
    entities.push({
      id: `geo-ac-${String(i + 1).padStart(3, '0')}`,
      organizationId: 'org-12',
      slug: `academy-${i + 1}`,
      name: i === 0 ? 'Việt Dental Academy Flagship (Demo)' : `Trung tâm Đào tạo Nha khoa Mẫu ${i + 1} (Demo)`,
      category: 'academy',
      secondaryCategories: [],
      city: reg.city,
      district: dist,
      address: `${randInt(10, 220)} ${pick(STREETS)}, ${dist}, ${reg.city}`,
      lat: Number((reg.lat + (rng() - 0.5) * reg.spread).toFixed(5)),
      lng: Number((reg.lng + (rng() - 0.5) * reg.spread).toFixed(5)),
      phone: `028 7304 ${String(4000 + i).slice(-4)}`,
      openingHours: '08:00 – 18:00',
      openToday: true,
      open24h: false,
      verified: true,
      verificationStatus: 'verified',
      sponsored: false,
      specialties: ['orthodontics', 'implant', 'endodontics'],
      treatmentCategories: ['Workshop thực hành', 'Khóa trực tuyến'],
      indicativePriceMinVnd: 0,
      indicativePriceMaxVnd: 6500000,
      priceBand: '$$',
      rating: Number((4.5 + rng() * 0.45).toFixed(1)),
      reviewCount: randInt(20, 220),
      supportedLanguages: ['vi', 'en'],
      insuranceAccepted: [],
      hasParking: true,
      wheelchairAccessible: true,
      hasPediatricServices: false,
      dentalTourismReady: false,
      hasPromotion: false,
      nearbyAmenities: ['Phòng Lab thực hành', 'Hội trường 80 chỗ'],
      chairCount: 6,
      image: IMG_ACADEMY,
      isDemo: true,
    });
  }

  // 300 fictional dentist profiles mapped to clinic entities
  const clinicEntities = entities.slice(0, 150);
  const dentists: GeoDentistSummary[] = Array.from({ length: 300 }, (_, i) => {
    const ce = clinicEntities[i % clinicEntities.length];
    return {
      id: `gdr-${String(i + 1).padStart(3, '0')}`,
      geoEntityId: ce.id,
      name: `BS. ${pick(LAST_NAMES)} ${pick(MID_NAMES)} ${pick(FIRST_NAMES)} (Demo)`,
      title: i % 4 === 0 ? 'Bác sĩ Chuyên khoa II' : i % 3 === 0 ? 'Bác sĩ Chuyên khoa I' : 'Bác sĩ Răng Hàm Mặt',
      specialty: SPEC_LIST[i % SPEC_LIST.length],
      yearsExperience: randInt(4, 24),
      licenseCode: `DEMO-GEO-${String(200000 + i)}`,
      languages: i % 3 === 0 ? ['vi', 'en'] : ['vi'],
      rating: Number((4.4 + rng() * 0.55).toFixed(1)),
      isDemo: true,
    };
  });

  // Sample pending location verification requests (never auto-published)
  const verificationRequests: GeoVerificationRequest[] = entities
    .filter((e) => e.verificationStatus === 'pending')
    .slice(0, 5)
    .map((e, idx) => ({
      id: `vr-${idx + 1}`,
      entityId: e.id,
      entityName: e.name,
      organizationId: e.organizationId,
      proposedLat: e.lat,
      proposedLng: e.lng,
      proposedAddress: e.address,
      submittedBy: 'Quản trị chi nhánh (Demo)',
      submittedAt: '2026-12-25',
      status: 'pending',
    }));

  return { entities, dentists, verificationRequests };
}
