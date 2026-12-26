import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Building2, Plus } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import type { BranchTransfer } from '../../types/denhub';
import { Button, Modal, SectionHeading, StatCell } from '../../components/ui/Primitives';

const TRANSFER_STATUS_VI: Record<BranchTransfer['status'], string> = {
  requested: 'Đề xuất',
  in_transit: 'Đang luân chuyển',
  received: 'Đã nhận kho',
};

export const Chain360Page: React.FC = () => {
  const {
    dataset,
    appointments,
    invoices,
    branchTransfers,
    createBranchTransfer,
    advanceBranchTransfer,
    activeBranchId,
    setActiveBranchId,
    navigate,
    locale,
  } = useDenhub();

  const [orgFilter, setOrgFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [fromBranchId, setFromBranchId] = useState('br-01');
  const [toBranchId, setToBranchId] = useState('br-02');
  const [sku, setSku] = useState('MAT-COMP-A2');
  const [itemName, setItemName] = useState('Composite Nano A2');
  const [qty, setQty] = useState(5);
  const [unit, setUnit] = useState('ống');

  const branchRows = useMemo(() => {
    return dataset.branches
      .filter((b) => !orgFilter || b.organizationId === orgFilter)
      .map((b) => {
        const apts = appointments.filter((a) => a.branchId === b.id);
        const completed = apts.filter((a) => a.status === 'completed').length;
        const paid = invoices.filter((i) => i.branchId === b.id).reduce((s, i) => s + i.paidVnd, 0);
        const ar = invoices
          .filter((i) => i.branchId === b.id && i.status !== 'refunded')
          .reduce((s, i) => s + (i.totalVnd - i.paidVnd), 0);
        return { branch: b, totalApts: apts.length, completed, paid, ar };
      });
  }, [dataset.branches, appointments, invoices, orgFilter]);

  const totalCollected = branchRows.reduce((s, r) => s + r.paid, 0);
  const totalChairs = branchRows.reduce((s, r) => s + r.branch.chairCount, 0);

  const handleCreateTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromBranchId === toBranchId || qty < 1) return;
    createBranchTransfer({
      fromBranchId,
      toBranchId,
      sku: sku.trim() || 'SKU-DEMO',
      itemName: itemName.trim() || 'Vật tư nha khoa',
      quantity: qty,
      unit: unit.trim() || 'đơn vị',
    });
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Quản trị chuỗi nha khoa (Chain 360)"
        subtitle="So sánh hiệu suất đa chi nhánh trực tiếp từ lịch hẹn, hóa đơn và điều phối vật tư nội bộ toàn chuỗi."
        action={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="w-3.5 h-3.5" /> Tạo phiếu điều chuyển
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Số chi nhánh hiển thị" value={branchRows.length} note={`${dataset.organizations.length} tổ chức trong hệ sinh thái`} />
        <StatCell label="Tổng ghế máy chuẩn" value={totalChairs} note="Phân bổ theo hồ sơ chi nhánh" />
        <StatCell label="Thực thu theo bộ lọc" value={formatVnd(totalCollected, locale)} note="Tổng hợp trực tiếp từ sổ hóa đơn" />
        <StatCell label="Phiếu điều chuyển" value={branchTransfers.length} note={`${branchTransfers.filter((t) => t.status !== 'received').length} phiếu đang xử lý`} />
      </div>

      {/* Multi-branch comparison */}
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
        <div className="p-3.5 border-b border-[#D6E2E4] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#0F2233] flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-[#0B4F54]" /> So sánh chi nhánh & chuyển nhanh ngữ cảnh làm việc
          </span>
          <select value={orgFilter} onChange={(e) => setOrgFilter(e.target.value)} className="h-8 px-2 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded">
            <option value="">Tất cả tổ chức</option>
            {dataset.organizations.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[820px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2.5 px-4">Chi nhánh</th>
                <th className="py-2.5 px-4">Thành phố</th>
                <th className="py-2.5 px-4 text-right">Ghế</th>
                <th className="py-2.5 px-4 text-right">Lịch hẹn (Hoàn tất)</th>
                <th className="py-2.5 px-4 text-right">Thực thu</th>
                <th className="py-2.5 px-4 text-right">Công nợ</th>
                <th className="py-2.5 px-4 text-right">Ngữ cảnh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {branchRows.slice(0, 18).map((row) => {
                const isActive = activeBranchId === row.branch.id;
                return (
                  <tr key={row.branch.id} className={isActive ? 'bg-[#EFF7F6]' : 'hover:bg-[#F7FAFA]'}>
                    <td className="py-2.5 px-4 font-medium text-[#0F2233]">{row.branch.name}</td>
                    <td className="py-2.5 px-4 text-[#3E5163]">{row.branch.city}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{row.branch.chairCount}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{row.totalApts} ({row.completed})</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{formatVnd(row.paid, locale)}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#A65C08]">{formatVnd(row.ar, locale)}</td>
                    <td className="py-2.5 px-4 text-right">
                      <Button
                        size="sm"
                        variant={isActive ? 'primary' : 'secondary'}
                        onClick={() => {
                          setActiveBranchId(row.branch.id);
                          navigate('/workspace/clinic');
                        }}
                      >
                        {isActive ? 'Đang chọn' : 'Chuyển tới'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inter-branch transfers */}
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
        <div className="p-3.5 border-b border-[#D6E2E4] text-xs font-semibold text-[#0F2233] flex items-center gap-1.5">
          <ArrowRightLeft className="w-4 h-4 text-[#0B4F54]" /> Điều chuyển vật tư nội bộ liên chi nhánh
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[740px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2.5 px-4">Mã phiếu</th>
                <th className="py-2.5 px-4">Từ chi nhánh</th>
                <th className="py-2.5 px-4">Đến chi nhánh</th>
                <th className="py-2.5 px-4">Vật tư / Số lượng</th>
                <th className="py-2.5 px-4">Trạng thái</th>
                <th className="py-2.5 px-4 text-right">Cập nhật</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {branchTransfers.map((trf) => {
                const from = dataset.branches.find((b) => b.id === trf.fromBranchId)?.name || trf.fromBranchId;
                const to = dataset.branches.find((b) => b.id === trf.toBranchId)?.name || trf.toBranchId;
                return (
                  <tr key={trf.id} className="hover:bg-[#F7FAFA]">
                    <td className="py-2.5 px-4 font-mono">{trf.code}<span className="block text-[11px] text-[#5D6F80]">{trf.createdAt}</span></td>
                    <td className="py-2.5 px-4">{from}</td>
                    <td className="py-2.5 px-4">{to}</td>
                    <td className="py-2.5 px-4 font-medium">{trf.itemName} · <span className="font-mono">{trf.quantity} {trf.unit}</span></td>
                    <td className="py-2.5 px-4 font-medium text-[#0B4F54]">{TRANSFER_STATUS_VI[trf.status]}</td>
                    <td className="py-2.5 px-4 text-right">
                      {trf.status === 'requested' && (
                        <Button size="sm" variant="secondary" onClick={() => advanceBranchTransfer(trf.id, 'in_transit')}>Xuất giao</Button>
                      )}
                      {trf.status === 'in_transit' && (
                        <Button size="sm" onClick={() => advanceBranchTransfer(trf.id, 'received')}>Xác nhận nhận</Button>
                      )}
                      {trf.status === 'received' && <span className="text-[#117A54]">Hoàn tất</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Tạo phiếu điều chuyển vật tư nội bộ">
        <form onSubmit={handleCreateTransfer} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              Chi nhánh xuất
              <select value={fromBranchId} onChange={(e) => setFromBranchId(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-sm">
                {dataset.branches.slice(0, 12).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className="block">
              Chi nhánh nhận
              <select value={toBranchId} onChange={(e) => setToBranchId(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-sm">
                {dataset.branches.slice(0, 12).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
          </div>
          {fromBranchId === toBranchId && <p className="text-[#B42318]">Chi nhánh xuất và nhận phải khác nhau.</p>}
          <label className="block">
            Mã SKU
            <input value={sku} onChange={(e) => setSku(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded font-mono text-sm" />
          </label>
          <label className="block">
            Tên vật tư
            <input value={itemName} onChange={(e) => setItemName(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              Số lượng
              <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm" />
            </label>
            <label className="block">
              Đơn vị
              <input value={unit} onChange={(e) => setUnit(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm" />
            </label>
          </div>
          <Button type="submit" className="w-full" disabled={fromBranchId === toBranchId || qty < 1}>Lưu phiếu điều chuyển</Button>
        </form>
      </Modal>
    </div>
  );
};
