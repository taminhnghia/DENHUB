import React from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, SectionHeading, StatCell } from '../../components/ui/Primitives';

export const InventoryPage: React.FC = () => {
  const { inventoryLots, adjustInventoryQty, locale, pushToast, navigate } = useDenhub();

  // Sort by expiry date (FEFO: First Expired, First Out)
  const fefoLots = [...inventoryLots].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  const totalValueVnd = inventoryLots.reduce((sum, lot) => sum + lot.quantity * lot.unitCostVnd, 0);
  const lowCount = inventoryLots.filter((lot) => lot.quantity < lot.minLevel && !lot.recalled).length;
  const recalledCount = inventoryLots.filter((lot) => lot.recalled).length;
  const earliestExpiry = fefoLots[0]?.expiryDate || '—';

  const move = (lotId: string, delta: number, reason: string) => {
    const res = adjustInventoryQty(lotId, delta, reason);
    if (!res.ok) pushToast(res.error || 'Không thể xuất kho.', 'err');
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Kho vật tư, mua hàng & truy xuất lô FEFO"
        subtitle="Ưu tiên xuất trước các lô gần hạn (FEFO). Hệ thống chặn nghiêm ngặt tồn kho âm và khóa xuất lô đang thu hồi (Recall)."
        action={
          <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/chain')}>
            Điều chuyển chi nhánh
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Tổng giá trị tồn kho (giá vốn)" value={formatVnd(totalValueVnd, locale)} note="Tính từ đơn giá lô nhập hiện có" />
        <StatCell label="Lô dưới định mức (PO)" value={lowCount} note="Đề xuất bổ sung mua hàng B2B" />
        <StatCell label="Lô đang thu hồi (Recall)" value={recalledCount} note="Tự động khóa xuất điều trị" />
        <StatCell label="Hạn dùng gần nhất (FEFO)" value={earliestExpiry} note="Ưu tiên xuất trước theo hạn" />
      </div>

      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <table className="w-full text-xs min-w-[820px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-3 px-4">SKU / Vật tư</th>
              <th className="py-3 px-4">Số lô (Lot)</th>
              <th className="py-3 px-4">Hạn dùng (FEFO)</th>
              <th className="py-3 px-4 text-right">Tồn kho</th>
              <th className="py-3 px-4 text-right">Đơn giá</th>
              <th className="py-3 px-4">Cảnh báo</th>
              <th className="py-3 px-4 text-right">Nhập / Xuất</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {fefoLots.map((lot) => {
              const low = lot.quantity < lot.minLevel;
              return (
                <tr key={lot.id} className="hover:bg-[#F7FAFA]">
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#0F2233]">{lot.name}</p>
                    <p className="text-[11px] font-mono text-[#5D6F80]">{lot.sku} · {lot.warehouse}</p>
                  </td>
                  <td className="py-3 px-4 font-mono">{lot.lotNumber}</td>
                  <td className="py-3 px-4 font-mono tabular-nums">{lot.expiryDate}</td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                    {lot.quantity} {lot.unit}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{formatVnd(lot.unitCostVnd, locale)}</td>
                  <td className="py-3 px-4">
                    {lot.recalled ? (
                      <span className="inline-flex items-center gap-1 text-[#B42318] font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" /> Thu hồi (Recall)
                      </span>
                    ) : low ? (
                      <span className="text-[#A65C08] font-medium">Dưới định mức ({lot.minLevel})</span>
                    ) : (
                      <span className="text-[#117A54]">Ổn định</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => move(lot.id, -2, 'Xuất điều trị')}>-2</Button>
                      <Button size="sm" variant="secondary" onClick={() => move(lot.id, 5, 'Nhập hàng bổ sung')}>+5</Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const EquipmentPage: React.FC = () => {
  const { equipment, verifySterilization } = useDenhub();
  return (
    <div className="space-y-6">
      <SectionHeading
        title="Quản lý thiết bị, bảo trì & nhật ký vô trùng"
        subtitle="Theo dõi số serial, lịch hiệu chuẩn, thời gian ngừng máy và xác nhận quy trình tiệt trùng Autoclave."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {equipment.map((eq) => (
          <div key={eq.id} className="bg-white border border-[#D6E2E4] rounded-md p-5 flex flex-col justify-between">
            <div>
              <div className="flex justify-between gap-2 text-xs">
                <span className="font-mono text-[#5D6F80]">{eq.serialNumber} · {eq.category}</span>
                <span className={eq.status === 'operational' ? 'text-[#117A54] font-medium' : eq.status === 'due_service' ? 'text-[#A65C08] font-medium' : 'text-[#B42318] font-medium'}>
                  {eq.status === 'operational' ? 'Sẵn sàng' : eq.status === 'due_service' ? 'Sắp đến hạn bảo trì' : 'Đang sửa chữa'}
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#0F2233] mt-1">{eq.name}</h3>
              <dl className="mt-3 space-y-1 text-xs text-[#3E5163]">
                <p>Bảo hành đến: <span className="font-mono">{eq.warrantyUntil}</span></p>
                <p>Bảo trì tiếp theo: <span className="font-mono">{eq.nextMaintenance}</span> · Ngừng máy: {eq.downtimeHours} giờ</p>
                <p>Xác nhận vô trùng gần nhất: <span className="font-mono">{eq.sterilizationVerifiedAt || 'Chưa ghi nhận hôm nay'}</span></p>
              </dl>
            </div>
            <Button size="sm" variant="secondary" className="mt-4 w-fit" onClick={() => verifySterilization(eq.id)}>
              <ShieldCheck className="w-3.5 h-3.5" /> Ký xác nhận vô trùng
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};
