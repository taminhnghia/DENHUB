import React, { Suspense, lazy, useMemo, useState } from 'react';
import { RefreshCw, CheckCircle2, XCircle, MapPin } from 'lucide-react';
import { buildGeoDataset } from '../../data/geoSeedData';
import { MapDiagnosticsService, MapProviderService, RoutingProvider } from '../../services/geo/geoEngine';
import { CONNECT_API_CONTRACTS, INITIAL_CONNECT_EVENTS, retryConnectEvent } from '../../services/geo/connectEngine';
import type { ConnectSyncEvent, GeoVerificationRequest, MapProviderState } from '../../types/geo';
import { Button, SectionHeading, StatCell } from '../../components/ui/Primitives';
import { useDenhub } from '../../services/store';

const LazyLeafletPicker = lazy(() => import('../../components/map/LeafletFallbackCanvas'));

export const GeoAdminPage: React.FC = () => {
  const { domainEvents } = useDenhub();
  const geoData = useMemo(() => buildGeoDataset(), []);
  const audit = useMemo(() => MapDiagnosticsService.auditCoordinates(geoData.entities), [geoData.entities]);
  const webglOk = useMemo(() => MapProviderService.detectWebGL(), []);

  const [tab, setTab] = useState<'health' | 'verify' | 'picker' | 'connect'>('health');
  const [diagLogs, setDiagLogs] = useState(() => MapDiagnosticsService.loadLogs());
  const [verifications, setVerifications] = useState<GeoVerificationRequest[]>(geoData.verificationRequests);
  const [connectEvents, setConnectEvents] = useState<ConnectSyncEvent[]>(INITIAL_CONNECT_EVENTS);

  // Location Picker state for authorized clinic admins
  const [pickCoord, setPickCoord] = useState({ lat: 10.7769, lng: 106.7009 });
  const [branchAddress, setBranchAddress] = useState('123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh');
  const [pickerState, setPickerState] = useState<MapProviderState>('INITIALIZING');

  const handleVerifyAction = (id: string, status: 'approved' | 'rejected') => {
    setVerifications((prev) => prev.map((v) => (v.id === id ? { ...v, status, reviewerNote: status === 'approved' ? 'Đã xác thực tọa độ.' : 'Cần bổ sung giấy phép địa điểm.' } : v)));
  };

  const handleSubmitLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: GeoVerificationRequest = {
      id: `vr-new-${Date.now()}`,
      entityId: 'geo-cl-001',
      entityName: 'Chi nhánh mới gửi xác minh (Demo)',
      organizationId: 'org-01',
      proposedLat: pickCoord.lat,
      proposedLng: pickCoord.lng,
      proposedAddress: branchAddress,
      submittedBy: 'Quản trị phòng khám (Demo)',
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'pending',
    };
    setVerifications((prev) => [newReq, ...prev]);
    setTab('verify');
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Trung tâm quản trị GEO & Connect Engine"
        subtitle="Chẩn đoán MapLibre/OpenFreeMap/Leaflet, kiểm duyệt tọa độ chi nhánh, phát hiện trùng lặp và giám sát API tích hợp công khai."
        action={
          <Button size="sm" variant="secondary" onClick={() => setDiagLogs(MapDiagnosticsService.loadLogs())}>
            <RefreshCw className="w-3.5 h-3.5" /> Làm mới chẩn đoán
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Địa điểm mẫu đã lập chỉ mục" value={geoData.entities.length} note="150 PK · 30 Lab · 50 NCC · 20 Đào tạo" />
        <StatCell label="Hỗ trợ WebGL (Trình duyệt)" value={webglOk ? 'Sẵn sàng' : 'Không có'} note="Tự chuyển Leaflet khi thiếu WebGL" />
        <StatCell label="Tọa độ lỗi / Trùng lặp" value={`${audit.invalid.length} / ${audit.duplicates.length}`} note="Tự động kiểm tra lat/lng hợp lệ" />
        <StatCell label="Chờ duyệt xác minh" value={verifications.filter((v) => v.status === 'pending').length} note="Không tự động công khai chưa duyệt" />
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-[#D6E2E4] pb-3">
        {[
          { id: 'health', label: 'Chẩn đoán nhà cung cấp' },
          { id: 'verify', label: 'Hàng chờ xác minh tọa độ' },
          { id: 'picker', label: 'Chọn tọa độ chi nhánh (Location Picker)' },
          { id: 'connect', label: 'DENHUB Connect Engine (API v1)' },
        ].map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id as typeof tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === tb.id ? 'bg-[#0B4F54] text-white' : 'bg-white border border-[#D6E2E4] text-[#3E5163]'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {tab === 'health' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
            <table className="w-full text-xs min-w-[680px]">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2.5 px-4">Thành phần GEO</th>
                  <th className="py-2.5 px-4">Trạng thái</th>
                  <th className="py-2.5 px-4">Chi tiết kỹ thuật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                <tr><td className="py-2.5 px-4 font-medium">MapLibre GL JS + OpenFreeMap</td><td className="py-2.5 px-4 text-[#0B4F54]">Mặc định (Miễn phí)</td><td className="py-2.5 px-4">Styles: Liberty, Positron, Bright; không yêu cầu API key</td></tr>
                <tr><td className="py-2.5 px-4 font-medium">Leaflet + OpenStreetMap</td><td className="py-2.5 px-4 text-[#117A54]">Dự phòng tự động</td><td className="py-2.5 px-4">Tự kích hoạt khi thiếu WebGL hoặc quá tải vector style</td></tr>
                <tr><td className="py-2.5 px-4 font-medium">Geocoding Adapter</td><td className="py-2.5 px-4 text-[#A65C08]">Mô phỏng nội bộ</td><td className="py-2.5 px-4">Danh mục 10 vùng đô thị Việt Nam; sẵn sàng Nominatim/Photon</td></tr>
                <tr><td className="py-2.5 px-4 font-medium">Routing Provider</td><td className="py-2.5 px-4 text-[#A65C08]">Chưa cấu hình</td><td className="py-2.5 px-4">Trả khoảng cách đường chim bay ước tính ({RoutingProvider.liveRoutingConfigured ? 'live' : 'không bịa giờ đi'})</td></tr>
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
            <h3 className="text-sm font-semibold text-[#0F2233] mb-2">Nhật ký chẩn đoán bản đồ gần đây ({diagLogs.length})</h3>
            {diagLogs.length === 0 ? (
              <p className="text-xs text-[#5D6F80]">Chưa có sự kiện nào. Hãy mở trang `/map` để ghi nhận trạng thái tải tile thực tế.</p>
            ) : (
              <div className="divide-y divide-[#EFF7F6] text-xs max-h-56 overflow-y-auto">
                {diagLogs.map((l) => (
                  <div key={l.id} className="py-2 flex flex-wrap justify-between gap-2">
                    <span><strong className="font-mono text-[#0B4F54]">{l.engine}</strong> · {l.state} — {l.detail}</span>
                    <span className="font-mono text-[#5D6F80]">{l.timestamp}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'verify' && (
        <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
          <table className="w-full text-xs min-w-[720px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2.5 px-4">Cơ sở đề xuất</th>
                <th className="py-2.5 px-4">Địa chỉ / Tọa độ</th>
                <th className="py-2.5 px-4">Trạng thái</th>
                <th className="py-2.5 px-4 text-right">Kiểm duyệt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {verifications.map((vr) => (
                <tr key={vr.id}>
                  <td className="py-2.5 px-4 font-medium text-[#0F2233]">{vr.entityName}<span className="block text-[11px] font-normal text-[#5D6F80]">{vr.submittedAt}</span></td>
                  <td className="py-2.5 px-4">{vr.proposedAddress}<span className="block font-mono text-[11px] text-[#5D6F80]">{vr.proposedLat}, {vr.proposedLng}</span></td>
                  <td className="py-2.5 px-4 font-medium">{vr.status}</td>
                  <td className="py-2.5 px-4 text-right">
                    {vr.status === 'pending' ? (
                      <div className="inline-flex gap-1.5">
                        <Button size="sm" onClick={() => handleVerifyAction(vr.id, 'approved')}><CheckCircle2 className="w-3.5 h-3.5" /> Duyệt</Button>
                        <Button size="sm" variant="danger" onClick={() => handleVerifyAction(vr.id, 'rejected')}><XCircle className="w-3.5 h-3.5" /> Từ chối</Button>
                      </div>
                    ) : (
                      <span className="text-[#5D6F80]">{vr.reviewerNote}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'picker' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleSubmitLocation} className="lg:col-span-5 bg-white border border-[#D6E2E4] rounded-md p-5 space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#0B4F54]" /> Chọn & gửi duyệt tọa độ chi nhánh
            </h3>
            <label className="block">
              Địa chỉ hiển thị công khai
              <input value={branchAddress} onChange={(e) => setBranchAddress(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                Vĩ độ (Latitude)
                <input type="number" step="0.00001" value={pickCoord.lat} onChange={(e) => setPickCoord((p) => ({ ...p, lat: Number(e.target.value) }))} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded font-mono" />
              </label>
              <label className="block">
                Kinh độ (Longitude)
                <input type="number" step="0.00001" value={pickCoord.lng} onChange={(e) => setPickCoord((p) => ({ ...p, lng: Number(e.target.value) }))} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded font-mono" />
              </label>
            </div>
            <p className="text-[#5D6F80]">Bấm trực tiếp lên bản đồ hoặc kéo thả ghim để điều chỉnh tọa độ chính xác. Tọa độ mới sẽ vào hàng chờ duyệt ({pickerState}).</p>
            <Button type="submit" className="w-full">Gửi yêu cầu xác minh tọa độ</Button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#D6E2E4] rounded-md overflow-hidden h-[420px]">
            <Suspense fallback={<div className="p-6 text-xs text-[#5D6F80]">Đang tải bản đồ chọn tọa độ...</div>}>
              <LazyLeafletPicker
                entities={[]}
                selectedId=""
                onSelectEntity={() => {}}
                center={pickCoord}
                zoom={14}
                showPrices={false}
                radiusKm={null}
                pickerMode
                pickerCoord={pickCoord}
                onPickCoord={(lat: number, lng: number) => setPickCoord({ lat, lng })}
                onStateChange={(st: MapProviderState) => setPickerState(st)}
              />
            </Suspense>
          </div>
        </div>
      )}

      {tab === 'connect' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#D6E2E4] text-sm font-semibold text-[#0F2233]">
              Hợp đồng API phiên bản hóa (Không bao giờ trả hồ sơ lâm sàng qua API khám phá)
            </div>
            <table className="w-full text-xs min-w-[680px]">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2.5 px-4">Method</th>
                  <th className="py-2.5 px-4">Endpoint</th>
                  <th className="py-2.5 px-4">Mục đích</th>
                  <th className="py-2.5 px-4">Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                {CONNECT_API_CONTRACTS.map((api) => (
                  <tr key={api.path}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#0B4F54]">{api.method}</td>
                    <td className="py-2.5 px-4 font-mono">{api.path}</td>
                    <td className="py-2.5 px-4">{api.purpose}</td>
                    <td className="py-2.5 px-4 font-mono text-[#5D6F80]">{api.authScope}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#D6E2E4] text-sm font-semibold text-[#0F2233]">
              Hàng đợi sự kiện đồng bộ & Webhooks (Idempotency)
            </div>
            <table className="w-full text-xs min-w-[740px]">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2.5 px-4">Topic</th>
                  <th className="py-2.5 px-4">Nội dung</th>
                  <th className="py-2.5 px-4">Idempotency Key</th>
                  <th className="py-2.5 px-4">Trạng thái</th>
                  <th className="py-2.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                {connectEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2.5 px-4 font-mono text-[#0B4F54]">{ev.topic}</td>
                    <td className="py-2.5 px-4">{ev.payloadSummary}</td>
                    <td className="py-2.5 px-4 font-mono text-[11px]">{ev.idempotencyKey}</td>
                    <td className="py-2.5 px-4 font-medium">{ev.status} (lần {ev.attempts})</td>
                    <td className="py-2.5 px-4 text-right">
                      {ev.status !== 'synced' ? (
                        <Button size="sm" variant="secondary" onClick={() => setConnectEvents((prev) => prev.map((x) => (x.id === ev.id ? retryConnectEvent(x) : x)))}>
                          Thử lại
                        </Button>
                      ) : (
                        <span className="text-[#117A54]">Hoàn tất</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
            <div className="px-4 py-3 border-b border-[#D6E2E4] text-sm font-semibold text-[#0F2233]">
              Sự kiện miền nghiệp vụ trực tiếp (Domain Events — {domainEvents.length})
            </div>
            <table className="w-full text-xs min-w-[760px]">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2.5 px-4">Sự kiện</th>
                  <th className="py-2.5 px-4">Nội dung</th>
                  <th className="py-2.5 px-4">Idempotency Key</th>
                  <th className="py-2.5 px-4">Thời điểm</th>
                  <th className="py-2.5 px-4">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                {domainEvents.slice(0, 20).map((de) => (
                  <tr key={de.id}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#0B4F54]">{de.name}</td>
                    <td className="py-2.5 px-4">{de.summary}</td>
                    <td className="py-2.5 px-4 font-mono text-[11px]">{de.idempotencyKey}</td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#5D6F80]">{de.timestamp.slice(0, 19).replace('T', ' ')}</td>
                    <td className="py-2.5 px-4 font-medium text-[#117A54]">{de.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
