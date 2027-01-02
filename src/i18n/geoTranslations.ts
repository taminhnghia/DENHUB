import type { Locale } from '../types/denhub';
import type { GeoLayerCategory, MapProviderState, TravelMode } from '../types/geo';

export const LAYER_LABELS: Record<GeoLayerCategory, Record<Locale, string>> = {
  clinic: { vi: 'Phòng khám', en: 'Clinics', 'zh-CN': '诊所', ja: 'クリニック', ko: '치과', es: 'Clínicas' },
  hospital: { vi: 'Bệnh viện RHM', en: 'Dental Hospitals', 'zh-CN': '口腔医院', ja: '歯科病院', ko: '치과병원', es: 'Hospitales' },
  chain_branch: { vi: 'Chuỗi & chi nhánh', en: 'Chains & Branches', 'zh-CN': '连锁分院', ja: 'チェーン分院', ko: '체인 지점', es: 'Cadenas' },
  dentist_office: { vi: 'Điểm khám bác sĩ', en: 'Dentist Practices', 'zh-CN': '医生执业点', ja: '歯科医師拠点', ko: '의사 진료소', es: 'Consultorios' },
  orthodontics: { vi: 'Chỉnh nha', en: 'Orthodontics', 'zh-CN': '正畸中心', ja: '矯正歯科', ko: '교정 센터', es: 'Ortodoncia' },
  implant: { vi: 'Implant', en: 'Implant Centers', 'zh-CN': '种植中心', ja: 'インプラント', ko: '임플란트', es: 'Implantes' },
  pediatric: { vi: 'Nha khoa trẻ em', en: 'Pediatric Dental', 'zh-CN': '儿童牙科', ja: '小児歯科', ko: '소아치과', es: 'Pediátrica' },
  cosmetic: { vi: 'Thẩm mỹ nha khoa', en: 'Cosmetic Dental', 'zh-CN': '美学牙科', ja: '審美歯科', ko: '심미치과', es: 'Estética' },
  lab: { vi: 'Xưởng Labo', en: 'Dental Labs', 'zh-CN': '技工室', ja: '歯科技工所', ko: '기공소', es: 'Laboratorios' },
  supplier: { vi: 'Nhà cung cấp', en: 'Suppliers', 'zh-CN': '供应商', ja: 'サプライヤー', ko: '공급업체', es: 'Proveedores' },
  academy: { vi: 'Trung tâm đào tạo', en: 'Training Centers', 'zh-CN': '培训中心', ja: '研修施設', ko: '교육센터', es: 'Academias' },
  emergency: { vi: 'Cấp cứu 24/7', en: 'Emergency 24/7', 'zh-CN': '24小时急诊', ja: '救急24時間', ko: '24시간 응급', es: 'Emergencias' },
  insurance_partner: { vi: 'Liên kết bảo hiểm', en: 'Insurance Partners', 'zh-CN': '保险合作', ja: '保険提携', ko: '보험 제휴', es: 'Seguros' },
  dental_tourism: { vi: 'Du lịch nha khoa', en: 'Dental Tourism', 'zh-CN': '牙科旅游', ja: '歯科医療観光', ko: '치과 관광', es: 'Turismo dental' },
};

export const LAYER_COLORS: Record<GeoLayerCategory, string> = {
  clinic: '#0B4F54',
  hospital: '#175CD3',
  chain_branch: '#0F6A70',
  dentist_office: '#1E6091',
  orthodontics: '#5925DC',
  implant: '#067647',
  pediatric: '#C11574',
  cosmetic: '#B54708',
  lab: '#6941C6',
  supplier: '#A65C08',
  academy: '#117A54',
  emergency: '#B42318',
  insurance_partner: '#026AA2',
  dental_tourism: '#0E7090',
};

export const STATE_LABELS: Record<MapProviderState, Record<Locale, string>> = {
  INITIALIZING: { vi: 'Đang khởi tạo bản đồ', en: 'Initializing map', 'zh-CN': '正在初始化', ja: '初期化中', ko: '초기화 중', es: 'Inicializando' },
  LOADING_STYLE: { vi: 'Đang tải lớp bản đồ', en: 'Loading map style', 'zh-CN': '加载地图样式', ja: 'スタイル読込中', ko: '스타일 로딩 중', es: 'Cargando estilo' },
  READY: { vi: 'Bản đồ sẵn sàng', en: 'Map ready', 'zh-CN': '地图就绪', ja: '準備完了', ko: '지도 준비됨', es: 'Mapa listo' },
  DEGRADED: { vi: 'Chế độ dự phòng (Leaflet / OSM)', en: 'Fallback mode (Leaflet / OSM)', 'zh-CN': '备用模式', ja: '代替モード', ko: '대체 모드', es: 'Modo respaldo' },
  PROVIDER_ERROR: { vi: 'Lỗi tải nhà cung cấp bản đồ', en: 'Map provider error', 'zh-CN': '地图服务错误', ja: 'プロバイダエラー', ko: '제공자 오류', es: 'Error de proveedor' },
  WEBGL_UNAVAILABLE: { vi: 'Thiết bị không hỗ trợ WebGL', en: 'WebGL unavailable', 'zh-CN': 'WebGL不可用', ja: 'WebGL非対応', ko: 'WebGL 불가', es: 'WebGL no disponible' },
  OFFLINE: { vi: 'Đang ngoại tuyến — Giữ nguyên danh sách', en: 'Offline — List remains available', 'zh-CN': '离线模式', ja: 'オフライン', ko: '오프라인', es: 'Sin conexión' },
  RETRYING: { vi: 'Đang thử kết nối lại', en: 'Retrying connection', 'zh-CN': '正在重试', ja: '再接続中', ko: '재시도 중', es: 'Reintentando' },
};

export const TRAVEL_MODE_LABELS: Record<TravelMode, Record<Locale, string>> = {
  walking: { vi: 'Đi bộ', en: 'Walk', 'zh-CN': '步行', ja: '徒歩', ko: '도보', es: 'A pie' },
  bicycle: { vi: 'Xe đạp', en: 'Bike', 'zh-CN': '骑行', ja: '自転車', ko: '자전거', es: 'Bici' },
  motorcycle: { vi: 'Xe máy', en: 'Motorbike', 'zh-CN': '摩托', ja: 'バイク', ko: '오토바이', es: 'Moto' },
  car: { vi: 'Ô tô', en: 'Car', 'zh-CN': '驾车', ja: '車', ko: '자동차', es: 'Auto' },
  transit: { vi: 'Công cộng', en: 'Transit', 'zh-CN': '公交', ja: '公共交通', ko: '대중교통', es: 'Transporte' },
};

export const GEO_UI: Record<Locale, {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  searchBounds: string;
  myLocation: string;
  saveArea: string;
  savedAreas: string;
  fullscreen: string;
  exitFullscreen: string;
  listToggle: string;
  mapToggle: string;
  layers: string;
  retry: string;
  estimatedDistanceNote: string;
  availableToday: string;
  clinic360: string;
  directionsOsm: string;
  directionsGoogle: string;
  bookFromMap: string;
  sponsoredLabel: string;
  organicLabel: string;
  noRoutingWarning: string;
  buildings3d: string;
  priceMarkers: string;
  destinations: string;
  addDestination: string;
  maxDestinations: string;
}> = {
  vi: {
    title: 'Bản đồ thông minh DENHUB (Dữ liệu mẫu)',
    subtitle: 'Tìm kiếm 250 cơ sở nha khoa giả lập tại Việt Nam theo chuyên khoa, bán kính, giờ mở cửa và lịch hẹn dùng chung. Không hiển thị dữ liệu bệnh nhân.',
    searchPlaceholder: 'Ví dụ: Nha khoa trẻ em trong bán kính 5 km, có chỗ đậu xe, bảo hiểm...',
    searchBounds: 'Tìm trong vùng bản đồ',
    myLocation: 'Vị trí của tôi',
    saveArea: 'Lưu vùng tìm',
    savedAreas: 'Vùng đã lưu',
    fullscreen: 'Mở rộng bản đồ',
    exitFullscreen: 'Thu gọn bản đồ',
    listToggle: 'Danh sách',
    mapToggle: 'Bản đồ',
    layers: 'Lớp dữ liệu',
    retry: 'Thử tải lại',
    estimatedDistanceNote: 'Khoảng cách đường chim bay ước tính (chưa kết nối dịch vụ định tuyến đường bộ).',
    availableToday: 'Còn lịch hôm nay',
    clinic360: 'Hồ sơ Clinic 360',
    directionsOsm: 'Chỉ đường OSM',
    directionsGoogle: 'Mở Google Maps',
    bookFromMap: 'Đặt lịch từ bản đồ',
    sponsoredLabel: 'Tài trợ',
    organicLabel: 'Tự nhiên',
    noRoutingWarning: 'Không mô phỏng thời gian di chuyển giả khi chưa cấu hình API định tuyến.',
    buildings3d: 'Khối 3D',
    priceMarkers: 'Hiện giá',
    destinations: 'Điểm đến tham chiếu (tối đa 3)',
    addDestination: 'Ghim điểm đến',
    maxDestinations: 'Đã đạt giới hạn 3 điểm đến.',
  },
  en: {
    title: 'DENHUB Smart Map (Demo Data)',
    subtitle: 'Explore 250 synthetic dental ecosystem locations across Vietnam with shared appointment availability. No patient data is ever exposed.',
    searchPlaceholder: 'Try: Pediatric dental within 5 km, parking, insurance...',
    searchBounds: 'Search this area',
    myLocation: 'My location',
    saveArea: 'Save area',
    savedAreas: 'Saved areas',
    fullscreen: 'Expand map',
    exitFullscreen: 'Collapse map',
    listToggle: 'List',
    mapToggle: 'Map',
    layers: 'Layers',
    retry: 'Retry map',
    estimatedDistanceNote: 'Estimated straight-line distance (live road routing provider not configured).',
    availableToday: 'Available today',
    clinic360: 'Clinic 360 Profile',
    directionsOsm: 'OSM Directions',
    directionsGoogle: 'Google Maps',
    bookFromMap: 'Book from map',
    sponsoredLabel: 'Sponsored',
    organicLabel: 'Organic',
    noRoutingWarning: 'Road travel times are not fabricated without a validated routing provider.',
    buildings3d: '3D Buildings',
    priceMarkers: 'Price tags',
    destinations: 'Saved destinations (max 3)',
    addDestination: 'Pin destination',
    maxDestinations: 'Maximum 3 destination points reached.',
  },
  'zh-CN': {
    title: 'DENHUB 智能地图（示例数据）',
    subtitle: '按专科、半径、营业时间与共享号源浏览250家越南示例牙科机构，不暴露任何患者数据。',
    searchPlaceholder: '例如：5公里内儿童牙科、有停车位、支持保险...',
    searchBounds: '搜索当前区域',
    myLocation: '我的位置',
    saveArea: '保存区域',
    savedAreas: '已存区域',
    fullscreen: '放大地图',
    exitFullscreen: '收起地图',
    listToggle: '列表',
    mapToggle: '地图',
    layers: '图层',
    retry: '重试加载',
    estimatedDistanceNote: '直线估算距离（尚未配置道路导航服务）。',
    availableToday: '今日可约',
    clinic360: '诊所360档案',
    directionsOsm: 'OSM导航',
    directionsGoogle: 'Google地图',
    bookFromMap: '地图预约',
    sponsoredLabel: '赞助',
    organicLabel: '自然',
    noRoutingWarning: '未配置导航服务前不虚构路程时间。',
    buildings3d: '3D建筑',
    priceMarkers: '价格标签',
    destinations: '参考目的地（最多3个）',
    addDestination: '添加目的地',
    maxDestinations: '最多保存3个目的地。',
  },
  ja: {
    title: 'DENHUB スマートマップ（デモ）',
    subtitle: 'ベトナム国内250件のサンプル歯科拠点を診療科・半径・共有予約枠で検索。患者情報は公開されません。',
    searchPlaceholder: '例：5km以内の小児歯科、駐車場あり、保険対応...',
    searchBounds: 'この範囲で検索',
    myLocation: '現在地',
    saveArea: '範囲を保存',
    savedAreas: '保存済み範囲',
    fullscreen: 'マップ拡大',
    exitFullscreen: '縮小',
    listToggle: '一覧',
    mapToggle: '地図',
    layers: 'レイヤー',
    retry: '再試行',
    estimatedDistanceNote: '直線距離の推定値（経路案内API未接続）。',
    availableToday: '本日空きあり',
    clinic360: 'Clinic 360詳細',
    directionsOsm: 'OSM経路',
    directionsGoogle: 'Googleマップ',
    bookFromMap: '地図から予約',
    sponsoredLabel: '広告',
    organicLabel: '通常',
    noRoutingWarning: '経路サービス未接続のため所要時間は捏造しません。',
    buildings3d: '3D建物',
    priceMarkers: '料金表示',
    destinations: '目的地ピン（最大3件）',
    addDestination: '目的地追加',
    maxDestinations: '目的地は最大3件までです。',
  },
  ko: {
    title: 'DENHUB 스마트 맵 (데모)',
    subtitle: '베트남 250개 가상 치과 거점을 진료과·반경·공유 예약 현황으로 검색합니다. 환자 정보는 노출되지 않습니다.',
    searchPlaceholder: '예: 5km 이내 소아치과, 주차 가능, 보험 제휴...',
    searchBounds: '이 지역 검색',
    myLocation: '내 위치',
    saveArea: '지역 저장',
    savedAreas: '저장된 지역',
    fullscreen: '지도 확대',
    exitFullscreen: '축소',
    listToggle: '목록',
    mapToggle: '지도',
    layers: '레이어',
    retry: '다시 시도',
    estimatedDistanceNote: '직선 추정 거리 (도로 경로 서비스 미연동).',
    availableToday: '오늘 예약 가능',
    clinic360: 'Clinic 360',
    directionsOsm: 'OSM 길찾기',
    directionsGoogle: 'Google 지도',
    bookFromMap: '지도에서 예약',
    sponsoredLabel: '스폰서',
    organicLabel: '일반',
    noRoutingWarning: '경로 API 미연동 시 이동 시간을 임의로 표시하지 않습니다.',
    buildings3d: '3D 건물',
    priceMarkers: '가격 표시',
    destinations: '기준 목적지 (최대 3개)',
    addDestination: '목적지 추가',
    maxDestinations: '최대 3개까지 저장 가능합니다.',
  },
  es: {
    title: 'Mapa Inteligente DENHUB (Demo)',
    subtitle: 'Explore 250 sedes dentales ficticias en Vietnam con disponibilidad compartida. Sin datos de pacientes.',
    searchPlaceholder: 'Ej.: Odontología pediátrica a 5 km, parking, seguro...',
    searchBounds: 'Buscar en esta zona',
    myLocation: 'Mi ubicación',
    saveArea: 'Guardar zona',
    savedAreas: 'Zonas guardadas',
    fullscreen: 'Ampliar mapa',
    exitFullscreen: 'Contraer',
    listToggle: 'Lista',
    mapToggle: 'Mapa',
    layers: 'Capas',
    retry: 'Reintentar',
    estimatedDistanceNote: 'Distancia estimada en línea recta (sin proveedor vial configurado).',
    availableToday: 'Disponible hoy',
    clinic360: 'Perfil Clinic 360',
    directionsOsm: 'Ruta OSM',
    directionsGoogle: 'Google Maps',
    bookFromMap: 'Reservar aquí',
    sponsoredLabel: 'Patrocinado',
    organicLabel: 'Orgánico',
    noRoutingWarning: 'No se inventan tiempos de viaje sin API de rutas validada.',
    buildings3d: 'Edificios 3D',
    priceMarkers: 'Precios',
    destinations: 'Destinos guardados (máx 3)',
    addDestination: 'Fijar destino',
    maxDestinations: 'Límite de 3 destinos alcanzado.',
  },
};

export interface GeoExtendedCopy {
  findBtn: string;
  advancedFilters: string;
  allVietnam: string;
  allRadii: string;
  resetFilters: string;
  compareBtn: string;
  engineLabel: string;
  resultsUnit: string;
  openSlotsUnit: string;
  availabilityDateLabel: string;
  availabilityUnknown: string;
  noResultsTitle: string;
  noResultsDesc: string;
  prodEmptyTitle: string;
  prodEmptyDesc: string;
  prodUnconfiguredTitle: string;
  prodUnconfiguredDesc: string;
  prodTitle: string;
  prodSubtitle: string;
  locationOk: string;
  locationDenied: string;
  locationUnavailable: string;
  areaSaved: string;
  pinAdded: string;
  clearAll: string;
  noPinnedYet: string;
  noSavedAreasYet: string;
  filterModalTitle: string;
  priceBandLabel: string;
  languageLabel: string;
  anyOption: string;
  optBudget: string;
  optStandard: string;
  optPremium: string;
  chkVerified: string;
  chkOpenToday: string;
  chk24h: string;
  chkAvailable: string;
  chkParking: string;
  chkInsurance: string;
  chkPediatric: string;
  chkPromo: string;
  applyBtn: string;
  resetBtn: string;
  compareModalTitle: string;
  compareEmpty: string;
  compareCriteria: string;
  compareType: string;
  compareSpecialties: string;
  comparePrice: string;
  compareAmenities: string;
  clearCompare: string;
  sheetExpand: string;
  sheetCollapse: string;
  shareBtn: string;
  shareCopied: string;
  closeLabel: string;
  distanceLabel: string;
  priceLabel: string;
  specialtiesLabel: string;
  dentistsLabel: string;
  verifiedPublic: string;
  verifiedDemo: string;
  pendingVerify: string;
  unverified: string;
  sourceDemo: string;
  sourceOsm: string;
  sourceBranch: string;
  sourceSelf: string;
  sourceAdmin: string;
  switchToLeaflet: string;
  offlineListHint: string;
  noHoursData: string;
  smartChips: string[];
}

const GEO_EXT_VI: GeoExtendedCopy = {
  findBtn: 'Tìm',
  advancedFilters: 'Bộ lọc nâng cao',
  allVietnam: 'Toàn quốc',
  allRadii: 'Mọi bán kính',
  resetFilters: 'Đặt lại lọc',
  compareBtn: 'So sánh',
  engineLabel: 'Trạng thái bản đồ',
  resultsUnit: 'kết quả',
  openSlotsUnit: 'khung giờ trống',
  availabilityDateLabel: 'Ngày xem lịch',
  availabilityUnknown: 'Chưa đủ dữ liệu giờ trống',
  noResultsTitle: 'Không có cơ sở phù hợp bộ lọc',
  noResultsDesc: 'Thử mở rộng bán kính hoặc đặt lại bộ lọc tìm kiếm.',
  prodEmptyTitle: 'Chưa có cơ sở nào trong cơ sở dữ liệu thật',
  prodEmptyDesc: 'Bản đồ nền Việt Nam vẫn hoạt động độc lập. Không tự động chèn dữ liệu giả vào Production.',
  prodUnconfiguredTitle: 'Chưa kết nối Supabase dữ liệu thật',
  prodUnconfiguredDesc: 'Bản đồ nền Việt Nam vẫn hiển thị bình thường. Hệ thống không tự fallback về dữ liệu Demo.',
  prodTitle: 'Bản đồ nha khoa Việt Nam',
  prodSubtitle: 'Dữ liệu công khai & cơ sở xác minh từ Supabase. Không hiển thị dữ liệu bệnh nhân hoặc dữ liệu Demo.',
  locationOk: 'Đã lấy vị trí thiết bị cục bộ (không ghi vào URL công khai).',
  locationDenied: 'Bạn đã từ chối quyền vị trí. Vui lòng chọn tỉnh/thành thủ công.',
  locationUnavailable: 'Không xác định được vị trí. Đang giữ khu vực hiện tại.',
  areaSaved: 'Đã lưu vùng tìm kiếm',
  pinAdded: 'Đã ghim điểm đến tham chiếu.',
  clearAll: 'Xóa tất cả',
  noPinnedYet: 'Chưa ghim điểm tham chiếu.',
  noSavedAreasYet: 'Bấm "Lưu vùng tìm" để lưu nhanh khu vực hiện tại.',
  filterModalTitle: 'Bộ lọc tìm kiếm nha khoa nâng cao',
  priceBandLabel: 'Phân khúc giá tham khảo',
  languageLabel: 'Ngôn ngữ hỗ trợ',
  anyOption: 'Tất cả',
  optBudget: 'Tiết kiệm ($)',
  optStandard: 'Phổ thông ($$)',
  optPremium: 'Cao cấp ($$$)',
  chkVerified: 'Đã xác minh',
  chkOpenToday: 'Mở cửa hôm nay',
  chk24h: 'Cấp cứu 24/7',
  chkAvailable: 'Còn lịch trống',
  chkParking: 'Có chỗ đậu xe',
  chkInsurance: 'Chấp nhận bảo hiểm',
  chkPediatric: 'Dịch vụ trẻ em',
  chkPromo: 'Có ưu đãi',
  applyBtn: 'Áp dụng',
  resetBtn: 'Đặt lại',
  compareModalTitle: 'So sánh cơ sở từ bản đồ',
  compareEmpty: 'Chưa chọn cơ sở nào để so sánh.',
  compareCriteria: 'Tiêu chí',
  compareType: 'Phân loại',
  compareSpecialties: 'Chuyên khoa',
  comparePrice: 'Giá tham khảo',
  compareAmenities: 'Bảo hiểm / Đậu xe',
  clearCompare: 'Xóa danh sách so sánh',
  sheetExpand: 'Mở danh sách',
  sheetCollapse: 'Thu gọn danh sách',
  shareBtn: 'Chia sẻ',
  shareCopied: 'Đã sao chép liên kết cơ sở.',
  closeLabel: 'Đóng',
  distanceLabel: 'Khoảng cách ước tính',
  priceLabel: 'Giá tham khảo',
  specialtiesLabel: 'Chuyên khoa & tiện ích',
  dentistsLabel: 'Bác sĩ tại cơ sở',
  verifiedPublic: 'Đã xác minh',
  verifiedDemo: 'Xác minh mẫu',
  pendingVerify: 'Chờ xác minh',
  unverified: 'Chưa xác minh',
  sourceDemo: 'Dữ liệu mẫu Demo',
  sourceOsm: 'Nguồn công khai OSM',
  sourceBranch: 'Chi nhánh Supabase',
  sourceSelf: 'Cơ sở tự đăng ký',
  sourceAdmin: 'Quản trị xác minh',
  switchToLeaflet: 'Chuyển sang Leaflet',
  offlineListHint: 'Danh sách cơ sở vẫn hoạt động bình thường.',
  noHoursData: 'Chưa có thông tin giờ mở cửa',
  smartChips: [
    'Nha khoa gần tôi',
    'Nha khoa mở cửa hôm nay',
    'Nha khoa trẻ em trong bán kính 5 km',
    'Bác sĩ chỉnh nha tại Thành phố Hồ Chí Minh',
    'Phòng khám Implant có lịch trống',
    'Nha khoa có chỗ đậu xe',
    'Nha khoa hỗ trợ bảo hiểm',
    'Nha khoa có hỗ trợ tiếng Anh',
  ],
};

const GEO_EXT_EN: GeoExtendedCopy = {
  findBtn: 'Search',
  advancedFilters: 'Advanced filters',
  allVietnam: 'All Vietnam',
  allRadii: 'Any radius',
  resetFilters: 'Reset filters',
  compareBtn: 'Compare',
  engineLabel: 'Map status',
  resultsUnit: 'results',
  openSlotsUnit: 'open slots',
  availabilityDateLabel: 'Availability date',
  availabilityUnknown: 'Live availability not yet linked',
  noResultsTitle: 'No locations match your filters',
  noResultsDesc: 'Try expanding the radius or resetting active filters.',
  prodEmptyTitle: 'No real facilities found in the database yet',
  prodEmptyDesc: 'The Vietnam base map stays active independently. Demo data is never injected in Production.',
  prodUnconfiguredTitle: 'Live Supabase directory not configured',
  prodUnconfiguredDesc: 'The Vietnam base map still renders normally. Production never falls back to Demo data.',
  prodTitle: 'Vietnam Dental Directory Map',
  prodSubtitle: 'Public and verified Supabase facilities. No patient data or synthetic Demo records.',
  locationOk: 'Local device position loaded (never written to public URLs).',
  locationDenied: 'Location permission denied. Please pick a city manually.',
  locationUnavailable: 'Unable to determine location. Keeping current view.',
  areaSaved: 'Saved search area',
  pinAdded: 'Reference destination pinned.',
  clearAll: 'Clear all',
  noPinnedYet: 'No pinned destinations yet.',
  noSavedAreasYet: 'Click "Save area" to bookmark your current map view.',
  filterModalTitle: 'Advanced dental search filters',
  priceBandLabel: 'Indicative price tier',
  languageLabel: 'Supported language',
  anyOption: 'Any',
  optBudget: 'Budget ($)',
  optStandard: 'Standard ($$)',
  optPremium: 'Premium ($$$)',
  chkVerified: 'Verified',
  chkOpenToday: 'Open today',
  chk24h: 'Emergency 24/7',
  chkAvailable: 'Slots available',
  chkParking: 'Parking',
  chkInsurance: 'Insurance accepted',
  chkPediatric: 'Pediatric care',
  chkPromo: 'Promotion',
  applyBtn: 'Apply',
  resetBtn: 'Reset',
  compareModalTitle: 'Compare selected locations',
  compareEmpty: 'No clinics selected for comparison.',
  compareCriteria: 'Criteria',
  compareType: 'Category',
  compareSpecialties: 'Specialties',
  comparePrice: 'Indicative price',
  compareAmenities: 'Insurance / Parking',
  clearCompare: 'Clear comparison',
  sheetExpand: 'Show list',
  sheetCollapse: 'Collapse list',
  shareBtn: 'Share',
  shareCopied: 'Clinic link copied to clipboard.',
  closeLabel: 'Close',
  distanceLabel: 'Estimated distance',
  priceLabel: 'Indicative price',
  specialtiesLabel: 'Specialties & amenities',
  dentistsLabel: 'Dentists at location',
  verifiedPublic: 'Verified',
  verifiedDemo: 'Demo verified',
  pendingVerify: 'Pending review',
  unverified: 'Unverified',
  sourceDemo: 'Demo seed data',
  sourceOsm: 'Public OSM source',
  sourceBranch: 'Supabase branch',
  sourceSelf: 'Self-registered',
  sourceAdmin: 'Admin verified',
  switchToLeaflet: 'Switch to Leaflet',
  offlineListHint: 'The clinic directory list remains available.',
  noHoursData: 'Opening hours not provided',
  smartChips: [
    'Dental clinic near me',
    'Open today',
    'Pediatric dental within 5 km',
    'Orthodontics in Ho Chi Minh City',
    'Implant center with open slots',
    'Dental clinic with parking',
    'Insurance accepted',
    'English speaking dentist',
  ],
};

export const GEO_EXTENDED_UI: Record<Locale, GeoExtendedCopy> = {
  vi: GEO_EXT_VI,
  en: GEO_EXT_EN,
  'zh-CN': GEO_EXT_EN,
  ja: GEO_EXT_EN,
  ko: GEO_EXT_EN,
  es: GEO_EXT_EN,
};
