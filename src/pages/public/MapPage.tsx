import React, { useMemo, useState } from 'react';
import { Navigation, ZoomIn, ZoomOut, LocateFixed, Layers } from 'lucide-react';
import { specialtyLabel } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import type { Branch } from '../../types/denhub';
import { Button, SectionHeading } from '../../components/ui/Primitives';

const KIND_META: Record<Branch['entityKind'], { label: string; color: string }> = {
  clinic: { label: 'Phòng khám', color: '#0B4F54' },
  hospital: { label: 'Bệnh viện RHM', color: '#175CD3' },
  specialist: { label: 'Chuyên khoa sâu', color: '#0F6A70' },
  lab: { label: 'Xưởng Labo', color: '#6941C6' },
  supplier: { label: 'Nhà cung cấp', color: '#A65C08' },
  training: { label: 'Đào tạo', color: '#117A54' },
  emergency: { label: 'Cấp cứu 24/7', color: '#B42318' },
};

// Simple equirectangular projection fitted to Vietnam bounding box (lat 8.5..23.5, lng 102..110.5)
function projectVN(lat: number, lng: number) {
  const x = ((lng - 101.8) / (110.6 - 101.8)) * 520;
  const y = ((23.6 - lat) / (23.6 - 8.4)) * 660;
  return { x, y };
}

const CITY_ANCHORS = [
  { name: 'Hà Nội', lat: 21.0285, lng: 105.8542 },
  { name: 'Hải Phòng', lat: 20.8449, lng: 106.6881 },
  { name: 'Huế', lat: 16.4637, lng: 107.5909 },
  { name: 'Đà Nẵng', lat: 16.0544, lng: 108.2022 },
  { name: 'Nha Trang', lat: 12.2388, lng: 109.1967 },
  { name: 'TP. Hồ Chí Minh', lat: 10.7769, lng: 106.7009 },
  { name: 'Cần Thơ', lat: 10.0452, lng: 105.7469 },
];

export const MapPage: React.FC = () => {
  const { dataset, navigate, locale, pushToast } = useDenhub();
  const params = new URLSearchParams(window.location.search);

  const [cityFilter, setCityFilter] = useState('');
  const [kindFilter, setKindFilter] = useState(params.get('kind') || '');
  const [priceFilter, setPriceFilter] = useState('');
  const [onlyOpen24h, setOnlyOpen24h] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [clustered, setClustered] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(params.get('focus') || dataset.branches[0]?.id || '');

  const filtered = useMemo(
    () =>
      dataset.branches.filter((b) => {
        if (cityFilter && b.city !== cityFilter) return false;
        if (kindFilter && b.entityKind !== kindFilter) return false;
        if (priceFilter && b.priceBand !== priceFilter) return false;
        if (onlyOpen24h && !b.open24h) return false;
        return true;
      }),
    [cityFilter, dataset.branches, kindFilter, onlyOpen24h, priceFilter],
  );

  const selected = filtered.find((b) => b.id === selectedId) || filtered[0] || null;

  // Group markers by city when clustering enabled & zoom <= 1.2
  const cityClusters = useMemo(() => {
    const map = new Map<string, Branch[]>();
    filtered.forEach((b) => {
      const arr = map.get(b.city) || [];
      arr.push(b);
      map.set(b.city, arr);
    });
    return Array.from(map.entries()).map(([city, items]) => {
      const avgLat = items.reduce((s, i) => s + i.lat, 0) / items.length;
      const avgLng = items.reduce((s, i) => s + i.lng, 0) / items.length;
      return { city, items, ...projectVN(avgLat, avgLng) };
    });
  }, [filtered]);

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      pushToast('Trình duyệt không hỗ trợ định vị. Đang hiển thị mặc định tại TP. Hồ Chí Minh.', 'info');
      setCityFilter('TP. Hồ Chí Minh');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        pushToast('Đã xin quyền vị trí thành công (mô phỏng khoảng cách gần TP. HCM trong dữ liệu mẫu).', 'ok');
        setCityFilter('TP. Hồ Chí Minh');
      },
      () => {
        pushToast('Bạn chưa cấp quyền vị trí. Vui lòng chọn tỉnh/thành thủ công.', 'warn');
      },
    );
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="Bản đồ hệ sinh thái nha khoa Việt Nam (Dữ liệu mẫu)"
        subtitle="Không bao giờ hiển thị vị trí bệnh nhân hay hồ sơ y tế trên bản đồ công khai. Sẵn sàng kết nối MapLibre GL / OpenStreetMap khi cấu hình biến môi trường."
        action={
          <Button size="sm" variant="secondary" onClick={handleRequestLocation}>
            <LocateFixed className="w-3.5 h-3.5" /> Vị trí của tôi
          </Button>
        }
      />

      {/* Filter toolbar */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-3.5 mb-5 flex flex-wrap items-center gap-3 text-xs">
        <select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="h-9 px-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded-md">
          <option value="">Toàn quốc</option>
          {CITY_ANCHORS.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
        <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value)} className="h-9 px-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded-md">
          <option value="">Mọi loại cơ sở</option>
          {(Object.keys(KIND_META) as Branch['entityKind'][]).map((k) => (
            <option key={k} value={k}>{KIND_META[k].label}</option>
          ))}
        </select>
        <select value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)} className="h-9 px-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded-md">
          <option value="">Mọi mức giá</option>
          <option value="$">Tiết kiệm ($)</option>
          <option value="$$">Phổ thông ($$)</option>
          <option value="$$$">Cao cấp ($$$)</option>
        </select>
        <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#3E5163]">
          <input type="checkbox" checked={onlyOpen24h} onChange={(e) => setOnlyOpen24h(e.target.checked)} />
          Cấp cứu 24/7
        </label>
        <button
          onClick={() => setClustered((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-2.5 h-9 rounded-md border cursor-pointer ${
            clustered ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white text-[#3E5163] border-[#D6E2E4]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> {clustered ? 'Đang gom cụm' : 'Hiện từng điểm'}
        </button>
        <span className="ml-auto text-[#5D6F80] tabular-nums">{filtered.length} địa điểm mẫu</span>
      </div>

      {/* Synchronized Map & List Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Vector Geo Map */}
        <div className="lg:col-span-7 bg-[#EFF7F6] border border-[#D6E2E4] rounded-md relative overflow-hidden min-h-[500px] flex flex-col">
          <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
            <button onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))))} className="p-2 bg-white border border-[#D6E2E4] rounded hover:border-[#0B4F54] cursor-pointer" aria-label="Phóng to">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.25).toFixed(2))))} className="p-2 bg-white border border-[#D6E2E4] rounded hover:border-[#0B4F54] cursor-pointer" aria-label="Thu nhỏ">
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center overflow-auto p-3">
            <svg
              viewBox="0 0 520 660"
              className="w-full max-w-[460px] h-auto transition-transform origin-center"
              style={{ transform: `scale(${zoom})` }}
              role="img"
              aria-label="Bản đồ phân bố hệ sinh thái nha khoa Việt Nam"
            >
              {/* Subtle lat/lng grid */}
              {[110, 220, 330, 440, 550].map((y) => (
                <line key={`hy-${y}`} x1="0" y1={y} x2="520" y2={y} stroke="#DCE6E8" strokeWidth="1" strokeDasharray="4 4" />
              ))}
              {[130, 260, 390].map((x) => (
                <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="660" stroke="#DCE6E8" strokeWidth="1" strokeDasharray="4 4" />
              ))}

              {/* Simplified clean Vietnam landmass silhouette */}
              <path
                d="M155,70 L205,58 L265,92 L310,122 L285,155 L260,185 L278,240 L315,288 L368,325 L398,370 L422,425 L418,478 L372,512 L318,538 L272,578 L230,612 L205,592 L222,545 L258,505 L285,465 L322,415 L335,368 L302,320 L250,262 L212,215 L182,165 L140,125 Z"
                fill="#FFFFFF"
                stroke="#B8CDD0"
                strokeWidth="2"
              />

              {/* City reference labels */}
              {CITY_ANCHORS.map((ca) => {
                const pt = projectVN(ca.lat, ca.lng);
                return (
                  <g key={ca.name}>
                    <text x={pt.x + 12} y={pt.y + 4} fontSize="11" fontWeight="600" fill="#3E5163">
                      {ca.name}
                    </text>
                  </g>
                );
              })}

              {/* Markers: Clustered or Individual */}
              {clustered && zoom <= 1.25
                ? cityClusters.map((cl) => {
                    const isSel = selected && selected.city === cl.city;
                    return (
                      <g
                        key={cl.city}
                        className="cursor-pointer"
                        onClick={() => {
                          setSelectedId(cl.items[0].id);
                          setCityFilter((prev) => (prev === cl.city ? '' : cl.city));
                        }}
                      >
                        <circle
                          cx={cl.x}
                          cy={cl.y}
                          r={isSel ? 18 : 14}
                          fill={isSel ? '#0B4F54' : '#0F6A70'}
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                        />
                        <text x={cl.x} y={cl.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
                          {cl.items.length}
                        </text>
                      </g>
                    );
                  })
                : filtered.map((b) => {
                    const pt = projectVN(b.lat, b.lng);
                    const isSel = selected?.id === b.id;
                    const color = KIND_META[b.entityKind].color;
                    return (
                      <g key={b.id} className="cursor-pointer" onClick={() => setSelectedId(b.id)}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSel ? 9 : 6}
                          fill={color}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                      </g>
                    );
                  })}
            </svg>
          </div>

          <div className="px-4 py-2.5 bg-white border-t border-[#D6E2E4] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5D6F80]">
            <div className="flex flex-wrap gap-3">
              {(Object.keys(KIND_META) as Branch['entityKind'][]).slice(0, 5).map((k) => (
                <span key={k} className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: KIND_META[k].color }} />
                  {KIND_META[k].label}
                </span>
              ))}
            </div>
            <span>Bản đồ tọa độ nội bộ (Demo) · Sẵn sàng MapLibre/OSM</span>
          </div>
        </div>

        {/* Synchronized Facility List & Selected Detail Card */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {selected && (
            <div className="bg-white border border-[#0B4F54] rounded-md p-4">
              <p className="text-xs font-medium text-[#0B4F54]">
                {KIND_META[selected.entityKind].label} · {selected.city} · {selected.district}
              </p>
              <h3 className="text-base font-semibold text-[#0F2233] mt-1">{selected.name}</h3>
              <p className="text-xs text-[#3E5163] mt-1.5">{selected.address}</p>
              <p className="text-xs text-[#5D6F80] mt-1">
                {selected.openingHours} · {selected.priceBand} · {selected.specialties.map((s) => specialtyLabel(s, locale)).join(', ')}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => navigate(`/booking?branchId=${selected.id}`)}>Đặt lịch khám</Button>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/clinics/${selected.slug}`)}>Xem hồ sơ</Button>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selected.lat}&mlon=${selected.lng}#map=15/${selected.lat}/${selected.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#D6E2E4] rounded-md hover:bg-[#EFF7F6]"
                >
                  <Navigation className="w-3.5 h-3.5" /> Chỉ đường OSM
                </a>
              </div>
            </div>
          )}

          <div className="bg-white border border-[#D6E2E4] rounded-md divide-y divide-[#EFF7F6] max-h-[380px] overflow-y-auto flex-1">
            {filtered.map((b) => {
              const active = selected?.id === b.id;
              return (
                <button
                  key={b.id}
                  onClick={() => setSelectedId(b.id)}
                  className={`w-full text-left p-3.5 cursor-pointer hover:bg-[#F7FAFA] ${active ? 'bg-[#EFF7F6]' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium" style={{ color: KIND_META[b.entityKind].color }}>
                      {KIND_META[b.entityKind].label}
                    </span>
                    <span className="text-xs text-[#5D6F80] tabular-nums">{b.city} · {b.priceBand}</span>
                  </div>
                  <p className="text-sm font-medium text-[#0F2233] mt-0.5">{b.name}</p>
                  <p className="text-xs text-[#5D6F80] mt-0.5">{b.district} · {b.openingHours}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
