import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Download } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import type { Invoice } from '../../types/denhub';
import { Button, downloadCsv, SectionHeading, StatCell } from '../../components/ui/Primitives';

const PAYMENT_METHODS: { id: Invoice['paymentMethod']; label: string }[] = [
  { id: 'cash', label: 'Tiền mặt' },
  { id: 'bank_transfer', label: 'Chuyển khoản' },
  { id: 'card', label: 'Thẻ POS' },
  { id: 'payos_sim', label: 'PayOS (Mô phỏng)' },
  { id: 'installment', label: 'Trả góp' },
];

export const FinancePage: React.FC = () => {
  const { invoices, appointments, labOrders, purchaseOrders, createInvoicePayment, financialSeriesLive, patients, dataset, locale, envMode } = useDenhub();
  const [statusFilter, setStatusFilter] = useState('');
  const [method, setMethod] = useState<Invoice['paymentMethod']>('bank_transfer');

  const totals = useMemo(() => {
    const billed = invoices.reduce((s, i) => s + i.totalVnd, 0);
    const collected = invoices.reduce((s, i) => s + i.paidVnd, 0);
    const ar = invoices.filter((i) => i.status !== 'refunded').reduce((s, i) => s + (i.totalVnd - i.paidVnd), 0);
    const supplierAp = purchaseOrders.reduce((s, po) => s + (po.totalVnd - po.paidVnd), 0);
    const labCost = labOrders.reduce((s, lo) => s + lo.priceVnd, 0);
    const completedApts = appointments.filter((a) => a.status === 'completed').length;
    const convRate = Math.round((completedApts / Math.max(1, appointments.length)) * 100);
    const occupiedChairs = dataset.chairs.filter((c) => c.status === 'occupied').length;
    const chairUtil = Math.round((occupiedChairs / Math.max(1, dataset.chairs.length)) * 100);
    const visitMap = new Map<string, number>();
    appointments.forEach((a) => visitMap.set(a.patientId, (visitMap.get(a.patientId) || 0) + 1));
    const repeatPatients = Array.from(visitMap.values()).filter((cnt) => cnt >= 2).length;
    const repeatRate = Math.round((repeatPatients / Math.max(1, visitMap.size)) * 100);
    return { billed, collected, ar, supplierAp, labCost, convRate, chairUtil, repeatRate };
  }, [appointments, dataset.chairs, invoices, labOrders, purchaseOrders]);

  const branchBreakdown = useMemo(() => {
    const map = new Map<string, { revenue: number; count: number }>();
    invoices.forEach((i) => {
      const cur = map.get(i.branchId) || { revenue: 0, count: 0 };
      map.set(i.branchId, { revenue: cur.revenue + i.paidVnd, count: cur.count + 1 });
    });
    return Array.from(map.entries())
      .map(([branchId, v]) => ({
        branchId,
        name: dataset.branches.find((b) => b.id === branchId)?.name || branchId,
        ...v,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [dataset.branches, invoices]);

  const doctorBreakdown = useMemo(() => {
    const map = new Map<string, { revenue: number; count: number }>();
    invoices.forEach((i) => {
      const cur = map.get(i.practitionerId) || { revenue: 0, count: 0 };
      map.set(i.practitionerId, { revenue: cur.revenue + i.paidVnd, count: cur.count + 1 });
    });
    return Array.from(map.entries())
      .map(([practitionerId, v]) => ({
        practitionerId,
        name: dataset.practitioners.find((d) => d.id === practitionerId)?.name || practitionerId,
        ...v,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [dataset.practitioners, invoices]);

  const filtered = invoices.filter((i) => !statusFilter || i.status === statusFilter).slice(0, 25);

  const exportCsv = () => {
    downloadCsv(
      'denhub_invoices_demo.csv',
      invoices.slice(0, 100).map((i) => ({
        Code: i.code,
        Date: i.issueDate,
        TotalVND: i.totalVnd,
        PaidVND: i.paidVnd,
        Status: i.status,
        Method: i.paymentMethod,
        Ref: i.immutableRef,
      })),
    );
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title={`Tài chính, thu ngân & sổ cái (${invoices.length} hóa đơn mẫu)`}
        subtitle="Biểu đồ và chỉ số tính toán động từ sổ hóa đơn thực tế trên phiên làm việc. Không tuyên bố tuân thủ chuẩn mực kế toán pháp lý khi chưa kiểm định."
        action={
          <Button size="sm" variant="secondary" onClick={exportCsv}>
            <Download className="w-3.5 h-3.5" /> Xuất CSV sổ hóa đơn
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Tổng giá trị hóa đơn" value={formatVnd(totals.billed, locale)} note={`${invoices.length} hóa đơn năm 2026 (mẫu)`} />
        <StatCell label="Đã thực thu" value={formatVnd(totals.collected, locale)} note="Cập nhật động khi thu ngân xác nhận" />
        <StatCell label="Công nợ phải thu (AR)" value={formatVnd(totals.ar, locale)} note="Hóa đơn chưa trả & trả một phần" />
        <StatCell label="Công nợ NCC (AP) & Chi phí Labo" value={formatVnd(totals.supplierAp + totals.labCost, locale)} note={`NCC: ${formatVnd(totals.supplierAp, locale)} · Labo: ${formatVnd(totals.labCost, locale)}`} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCell label="Hiệu suất ghế nha khoa" value={`${totals.chairUtil}%`} note={`Tính từ ${dataset.chairs.length} ghế trên hệ thống`} />
        <StatCell label="Tỷ lệ hoàn tất lịch hẹn" value={`${totals.convRate}%`} note={`Tính trên ${appointments.length} lịch hẹn liên thông`} />
        <StatCell label="Tỷ lệ bệnh nhân quay lại" value={`${totals.repeatRate}%`} note="Bệnh nhân có ≥ 2 lịch hẹn ghi nhận" />
      </div>

      {/* 12-Month Live Derived Chart */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
        <h3 className="text-sm font-semibold text-[#0F2233] mb-4">Doanh thu & chi phí vận hành 12 tháng (cập nhật động từ giao dịch thu ngân)</h3>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={financialSeriesLive} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6EEF0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5D6F80' }} axisLine={{ stroke: '#D6E2E4' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5D6F80' }} tickFormatter={(v) => `${Math.round(v / 1000000)}tr`} axisLine={false} tickLine={false} />
              <Tooltip formatter={(val) => formatVnd(Number(val), locale)} />
              <Bar dataKey="revenueVnd" name="Thực thu" fill="#0B4F54" radius={[3, 3, 0, 0]} />
              <Bar dataKey="expenseVnd" name="Chi phí" fill="#9BC3C1" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Invoice Ledger Table */}
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
        <div className="p-3.5 border-b border-[#D6E2E4] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#0F2233]">Sổ cái hóa đơn & thu ngân POS</span>
          <div className="flex flex-wrap items-center gap-2">
            <select value={method} onChange={(e) => setMethod(e.target.value as Invoice['paymentMethod'])} className="h-8 px-2 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded">
              {PAYMENT_METHODS.map((pm) => <option key={pm.id} value={pm.id}>Thu qua: {pm.label}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 px-2 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded">
              <option value="">Tất cả trạng thái</option>
              <option value="unpaid">Chưa thanh toán</option>
              <option value="partial">Thanh toán một phần</option>
              <option value="paid">Đã thanh toán</option>
              <option value="refunded">Hoàn tiền</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[780px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2.5 px-4">Mã HĐ</th>
                <th className="py-2.5 px-4">Ngày</th>
                <th className="py-2.5 px-4">Bệnh nhân</th>
                <th className="py-2.5 px-4 text-right">Tổng tiền</th>
                <th className="py-2.5 px-4 text-right">Đã thu</th>
                <th className="py-2.5 px-4">Trạng thái</th>
                <th className="py-2.5 px-4 text-right">Thu ngân</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {filtered.map((inv) => {
                const pt = patients.find((p) => p.id === inv.patientId);
                const remain = inv.totalVnd - inv.paidVnd;
                return (
                  <tr key={inv.id} className="hover:bg-[#F7FAFA]">
                    <td className="py-2.5 px-4 font-mono">{inv.code}</td>
                    <td className="py-2.5 px-4 tabular-nums">{inv.issueDate}</td>
                    <td className="py-2.5 px-4 text-[#0F2233]">{pt?.fullName || inv.patientId}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{formatVnd(inv.totalVnd, locale)}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{formatVnd(inv.paidVnd, locale)}</td>
                    <td className="py-2.5 px-4">{inv.status}</td>
                    <td className="py-2.5 px-4 text-right">
                      {remain > 0 && inv.status !== 'refunded' ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={envMode === 'PRODUCTION'}
                          onClick={() => createInvoicePayment(inv.id, remain, method)}
                        >
                          Thu đủ
                        </Button>
                      ) : (
                        <span className="text-[#117A54]">Khóa sổ</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contribution Margin by Service (Management Estimate) */}
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
        <div className="p-3.5 border-b border-[#D6E2E4] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#0F2233]">Hiệu quả đóng góp theo dịch vụ (Ước tính quản trị từ sổ hóa đơn)</span>
          <span className="text-[11px] text-[#5D6F80]">Giả định chi phí trực tiếp vật tư + labo = 38% doanh thu thực thu (chưa kiểm toán)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[680px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2.5 px-4">Dịch vụ</th>
                <th className="py-2.5 px-4 text-right">Số HĐ</th>
                <th className="py-2.5 px-4 text-right">Thực thu</th>
                <th className="py-2.5 px-4 text-right">Biến phí ước tính</th>
                <th className="py-2.5 px-4 text-right">Đóng góp ròng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {dataset.services.slice(0, 8).map((srv) => {
                const list = invoices.filter((i) => i.serviceId === srv.id);
                const paid = list.reduce((s, i) => s + i.paidVnd, 0);
                const estCost = Math.round(paid * 0.38);
                return (
                  <tr key={srv.id}>
                    <td className="py-2.5 px-4 font-medium text-[#0F2233]">{srv.nameVi}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{list.length}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{formatVnd(paid, locale)}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#5D6F80]">{formatVnd(estCost, locale)}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-[#117A54]">{formatVnd(paid - estCost, locale)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Revenue by Branch & Doctor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
          <div className="p-3.5 border-b border-[#D6E2E4] text-xs font-semibold text-[#0F2233]">
            Top doanh thu theo chi nhánh (tính động từ hóa đơn)
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2 px-4">Chi nhánh</th>
                <th className="py-2 px-4 text-right">Số HĐ</th>
                <th className="py-2 px-4 text-right">Thực thu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {branchBreakdown.map((b) => (
                <tr key={b.branchId}>
                  <td className="py-2 px-4 text-[#0F2233]">{b.name}</td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums">{b.count}</td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums font-medium text-[#0B4F54]">{formatVnd(b.revenue, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
          <div className="p-3.5 border-b border-[#D6E2E4] text-xs font-semibold text-[#0F2233]">
            Top doanh thu theo bác sĩ (tính động từ hóa đơn)
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2 px-4">Bác sĩ</th>
                <th className="py-2 px-4 text-right">Số HĐ</th>
                <th className="py-2 px-4 text-right">Thực thu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {doctorBreakdown.map((d) => (
                <tr key={d.practitionerId}>
                  <td className="py-2 px-4 text-[#0F2233]">{d.name}</td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums">{d.count}</td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums font-medium text-[#117A54]">{formatVnd(d.revenue, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
