import React, { useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, SafeImage, SectionHeading } from '../../components/ui/Primitives';

export const ImagingPage: React.FC = () => {
  const { dataset } = useDenhub();
  const [slider, setSlider] = useState(50);
  const before = dataset.medicalImages[1];
  const after = dataset.medicalImages[2];

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Chẩn đoán hình ảnh y khoa (Medical Imaging)"
        subtitle="Không tuyên bố năng lực chẩn đoán y khoa chuẩn DICOM khi chưa được kiểm định thiết bị. Không công khai ảnh bệnh nhân nếu chưa có đồng thuận."
      />

      <div className="bg-[#EFF7F6] border border-[#D6E2E4] rounded-md p-3.5 text-xs text-[#3E5163] flex items-start gap-2">
        <Info className="w-4 h-4 text-[#0B4F54] shrink-0 mt-0.5" />
        <span>DICOM Viewer Adapter: Đang chờ cấu hình endpoint đã kiểm định. Hiển thị ảnh minh họa không chứa dữ liệu bệnh nhân thật.</span>
      </div>

      {/* Before / After Comparison */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
        <h3 className="text-sm font-semibold text-[#0F2233] mb-3">So sánh ảnh trước / sau (Minh họa)</h3>
        <div className="relative aspect-[16/7] rounded-md overflow-hidden bg-[#0F2233]">
          <SafeImage src={after.imageRef} alt={after.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - slider}% 0 0)` }}>
            <SafeImage src={before.imageRef} alt={before.title} className="w-full h-full object-cover" />
          </div>
          <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${slider}%` }} />
        </div>
        <div className="mt-3 flex items-center gap-3 text-xs text-[#5D6F80]">
          <span>Trước</span>
          <input type="range" min="10" max="90" value={slider} onChange={(e) => setSlider(Number(e.target.value))} className="flex-1 accent-[#0B4F54]" />
          <span>Sau</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {dataset.medicalImages.map((img) => (
          <div key={img.id} className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
            <div className="aspect-[4/3] bg-[#EFF7F6] overflow-hidden">
              <SafeImage src={img.imageRef} alt={img.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 text-xs">
              <p className="font-semibold text-[#0F2233]">{img.title}</p>
              <p className="text-[#5D6F80] mt-1">{img.modality} · {img.capturedAt}</p>
              {img.dicomStudyUid && <p className="font-mono text-[10px] text-[#5D6F80] mt-1 truncate">UID: {img.dicomStudyUid}</p>}
              <p className="text-[#3E5163] mt-2">Chú thích: {img.annotations.join('; ')}</p>
              <p className="text-[#B42318] mt-1">Chia sẻ công khai: {img.consentForSharing ? 'Đã đồng thuận' : 'Khóa riêng tư'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SpecialtiesPage: React.FC = () => {
  const { dataset } = useDenhub();
  const [tab, setTab] = useState<'ortho' | 'implant'>('ortho');
  return (
    <div className="space-y-6">
      <SectionHeading
        title="Không gian chuyên khoa sâu (Orthodontics & Implantology)"
        subtitle="Mọi quyết định lâm sàng thuộc thẩm quyền của bác sĩ được cấp phép."
      />
      <div className="flex gap-2 border-b border-[#D6E2E4] pb-3">
        <button onClick={() => setTab('ortho')} className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${tab === 'ortho' ? 'bg-[#0B4F54] text-white' : 'bg-white border border-[#D6E2E4] text-[#3E5163]'}`}>
          Chỉnh nha (Khay & Mắc cài)
        </button>
        <button onClick={() => setTab('implant')} className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${tab === 'implant' ? 'bg-[#0B4F54] text-white' : 'bg-white border border-[#D6E2E4] text-[#3E5163]'}`}>
          Cấy ghép Implant & truy xuất lô
        </button>
      </div>

      {tab === 'ortho' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dataset.orthoCases.map((oc) => {
            const pct = Math.round((oc.currentTray / oc.totalTrays) * 100);
            return (
              <div key={oc.id} className="bg-white border border-[#D6E2E4] rounded-md p-5">
                <p className="text-xs text-[#5D6F80]">{oc.modality === 'clear_aligner' ? 'Khay trong suốt' : 'Mắc cài sứ'} · Thời gian dự kiến {oc.durationMonths} tháng</p>
                <h3 className="text-base font-semibold text-[#0F2233] mt-1">{oc.patientName}</h3>
                <p className="text-xs text-[#3E5163] mt-2">Cột mốc hiện tại: {oc.milestone}</p>
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-[#5D6F80] mb-1 tabular-nums">
                    <span>Khay / Lần chỉnh: {oc.currentTray} / {oc.totalTrays}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-2 bg-[#EFF7F6] rounded overflow-hidden">
                    <div className="h-full bg-[#0B4F54]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <p className="text-xs text-[#5D6F80] mt-3">Lịch tái khám tiếp theo: {oc.nextAdjustment}</p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
          <table className="w-full text-xs min-w-[680px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-3 px-4">Bệnh nhân</th>
                <th className="py-3 px-4">Vị trí răng</th>
                <th className="py-3 px-4">Hãng / Hệ trụ</th>
                <th className="py-3 px-4">Số lô (Lot)</th>
                <th className="py-3 px-4">Giai đoạn</th>
                <th className="py-3 px-4">Bảo hành mẫu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {dataset.implantCases.map((ic) => (
                <tr key={ic.id}>
                  <td className="py-3 px-4 font-medium text-[#0F2233]">{ic.patientName}</td>
                  <td className="py-3 px-4 font-mono">R{ic.toothNumber}</td>
                  <td className="py-3 px-4">{ic.brand}</td>
                  <td className="py-3 px-4 font-mono text-[#0B4F54]">{ic.lotNumber}</td>
                  <td className="py-3 px-4">{ic.stage}</td>
                  <td className="py-3 px-4 tabular-nums">{ic.warrantyYears} năm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export const TreatmentPlansPage: React.FC = () => {
  const { treatmentPlans, patients, approveTreatmentPlan, locale } = useDenhub();

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Kế hoạch điều trị & dự toán (300 kế hoạch mẫu)"
        subtitle="Tách biệt hoàn toàn giữa bảng dự toán chi phí và hóa đơn kế toán chính thức; lưu vết phiên bản & đồng thuận điện tử."
      />
      <div className="space-y-4">
        {treatmentPlans.slice(0, 8).map((tp) => {
          const pt = patients.find((p) => p.id === tp.patientId);
          const total = tp.items.reduce((s, it) => s + it.unitPriceVnd - it.discountVnd, 0);
          return (
            <div key={tp.id} className="bg-white border border-[#D6E2E4] rounded-md p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#EFF7F6]">
                <div>
                  <p className="text-xs font-mono text-[#5D6F80]">{tp.id.toUpperCase()} · v{tp.version} · {pt?.fullName}</p>
                  <h3 className="text-sm font-semibold text-[#0F2233] mt-0.5">{tp.title}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-semibold text-[#0B4F54] tabular-nums">{formatVnd(total, locale)}</span>
                  {tp.consentSigned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#117A54]">
                      <CheckCircle2 className="w-4 h-4" /> Đã duyệt
                    </span>
                  ) : (
                    <Button size="sm" onClick={() => approveTreatmentPlan(tp.id)}>Ghi nhận đồng thuận</Button>
                  )}
                </div>
              </div>
              <div className="mt-3 divide-y divide-[#EFF7F6] text-xs">
                {tp.items.map((it) => (
                  <div key={it.id} className="py-2 flex justify-between gap-3">
                    <span className="text-[#3E5163]">GĐ {it.stage} · {it.optionGroup === 'premium' ? 'Phương án nâng cao' : 'Tiêu chuẩn'} · {it.title}</span>
                    <span className="font-mono tabular-nums shrink-0">{formatVnd(it.unitPriceVnd - it.discountVnd, locale)}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
