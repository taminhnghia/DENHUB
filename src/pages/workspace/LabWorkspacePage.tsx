import React, { useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import type { LabOrder } from '../../types/denhub';
import { Button, Modal, SectionHeading } from '../../components/ui/Primitives';

const SMP02_STAGES: { id: LabOrder['stage']; label: string }[] = [
  { id: 'draft', label: '1. Bản nháp' },
  { id: 'submitted', label: '2. Đã gửi Lab' },
  { id: 'accepted', label: '3. Lab đã nhận' },
  { id: 'in_production', label: '4. Đang sản xuất' },
  { id: 'quality_review', label: '5. Kiểm định QC' },
  { id: 'ready_for_delivery', label: '6. Sẵn sàng giao' },
  { id: 'delivered', label: '7. Đã giao' },
  { id: 'accepted_by_clinic', label: '8. Nha khoa duyệt' },
  { id: 'remake_requested', label: '9. Yêu cầu làm lại' },
  { id: 'completed', label: '10. Hoàn tất' },
];

const LEGACY_STAGE_MAP: Partial<Record<LabOrder['stage'], LabOrder['stage']>> = {
  received: 'accepted',
  cad_design: 'in_production',
  milling: 'in_production',
  qc_glaze: 'quality_review',
  in_delivery: 'ready_for_delivery',
  remake: 'remake_requested',
};

function normalizeStage(stage: LabOrder['stage']): LabOrder['stage'] {
  return LEGACY_STAGE_MAP[stage] || stage;
}

export const LabWorkspacePage: React.FC = () => {
  const { labOrders, updateLabStage, createLabOrder, dataset, locale } = useDenhub();
  const [open, setOpen] = useState(false);
  const [patientCode, setPatientCode] = useState('BN-260001');
  const [teeth, setTeeth] = useState('16');
  const [restorationType, setRestorationType] = useState('Mão Zirconia');
  const [shade, setShade] = useState('A2');
  const [stlFileName, setStlFileName] = useState('scan_case_demo.stl');

  const stageCounts = SMP02_STAGES.map((st) => ({
    ...st,
    count: labOrders.filter((o) => normalizeStage(o.stage) === st.id).length,
  }));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createLabOrder({
      organizationId: 'org-01',
      branchId: 'br-01',
      labId: 'lab-01',
      patientCode: patientCode.trim() || 'BN-DEMO',
      dentistName: 'BS. CKI Nguyễn Minh Lan',
      teeth: teeth.split(',').map((n) => Number(n.trim())).filter(Boolean),
      restorationType,
      material: 'Multilayer Zirconia',
      shade,
      stlFileName,
      technician: 'Chờ phân công',
      dueDate: '2027-01-05',
      priceVnd: 1650000,
      warrantyMonths: 60,
      notes: 'Đơn tạo từ phòng khám mẫu.',
    });
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="DENHUB Lab — Quy trình 10 công đoạn nha khoa số"
        subtitle="Bảo vệ quyền riêng tư: chỉ chia sẻ mã bệnh nhân nội bộ, vị trí răng, màu răng và tệp STL tối thiểu cần thiết."
        action={<Button size="sm" onClick={() => setOpen(true)}><Plus className="w-3.5 h-3.5" /> Tạo đơn Labo mới</Button>}
      />

      <div className="bg-[#EFF7F6] border border-[#D6E2E4] rounded-md px-4 py-2.5 text-xs text-[#3E5163] flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-[#0B4F54] shrink-0" />
        <span>Hồ sơ labo ẩn hoàn toàn họ tên, số điện thoại và bệnh sử không liên quan của người bệnh.</span>
      </div>

      {/* Compact 10-stage pipeline overview */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {stageCounts.map((sc) => (
          <div key={sc.id} className="bg-white border border-[#D6E2E4] rounded px-3 py-2 flex items-center justify-between text-xs">
            <span className="text-[#3E5163] truncate pr-2">{sc.label}</span>
            <span className="font-mono font-semibold text-[#0B4F54] tabular-nums">{sc.count}</span>
          </div>
        ))}
      </div>

      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <table className="w-full text-xs min-w-[880px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-3 px-4">Mã đơn</th>
              <th className="py-3 px-4">Mã BN (Ẩn PII)</th>
              <th className="py-3 px-4">Răng / Phục hình</th>
              <th className="py-3 px-4">Màu / STL</th>
              <th className="py-3 px-4">Hạn giao</th>
              <th className="py-3 px-4 text-right">Đơn giá</th>
              <th className="py-3 px-4">Công đoạn sản xuất (10 bước)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {labOrders.map((lo) => (
              <tr key={lo.id} className="hover:bg-[#F7FAFA]">
                <td className="py-3 px-4 font-mono font-semibold text-[#0F2233]">
                  {lo.code}
                  <span className="block text-[11px] font-sans font-normal text-[#5D6F80]">{dataset.labs.find((l) => l.id === lo.labId)?.name}</span>
                </td>
                <td className="py-3 px-4 font-mono text-[#0B4F54]">{lo.patientCode}</td>
                <td className="py-3 px-4">
                  <span className="font-medium">R{lo.teeth.join(', R')}</span> · {lo.restorationType}
                </td>
                <td className="py-3 px-4 font-mono text-[11px]">
                  {lo.shade} · {lo.stlFileName || 'Chưa đính kèm'}
                </td>
                <td className="py-3 px-4 tabular-nums">{lo.dueDate}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{formatVnd(lo.priceVnd, locale)}</td>
                <td className="py-3 px-4">
                  <select
                    value={normalizeStage(lo.stage)}
                    onChange={(e) => updateLabStage(lo.id, e.target.value as LabOrder['stage'])}
                    className="h-8 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded text-xs cursor-pointer"
                  >
                    {SMP02_STAGES.map((st) => <option key={st.id} value={st.id}>{st.label}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Tạo phiếu đặt mẫu Labo (Tối thiểu dữ liệu bệnh nhân)">
        <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
          <label className="block">
            Mã bệnh nhân nội bộ (Không nhập tên thật)
            <input value={patientCode} onChange={(e) => setPatientCode(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm font-mono" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              Vị trí răng (FDI)
              <input value={teeth} onChange={(e) => setTeeth(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm font-mono" />
            </label>
            <label className="block">
              Màu răng (Shade)
              <select value={shade} onChange={(e) => setShade(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-sm">
                {['A1', 'A2', 'A3', 'B1', 'BL2', 'BL3'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
          <label className="block">
            Loại phục hình
            <input value={restorationType} onChange={(e) => setRestorationType(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm" />
          </label>
          <label className="block">
            Tên tệp quét STL (mô phỏng)
            <input value={stlFileName} onChange={(e) => setStlFileName(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm font-mono" />
          </label>
          <Button type="submit" className="w-full">Gửi đơn Labo</Button>
        </form>
      </Modal>
    </div>
  );
};
