import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Download } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, downloadCsv, SectionHeading, StatCell } from '../../components/ui/Primitives';

export const FinancePage: React.FC = () => {
  const { invoices, createInvoicePayment, dataset, patients, locale, envMode } = useDenhub();
  const [statusFilter, setStatusFilter] = useState('');

  const totals = useMemo(() => {
    const billed = invoices.reduce((s, i) => s + i.totalVnd, 0);
    const collected = invoices.reduce((s, i) => s + i.paidVnd, 0);
    const ar = invoices.filter((i) => i.status !== 'refunded').reduce((s, i) => s + (i.totalVnd - i.paidVnd), 0);
    return { billed, collected, ar };
  }, [invoices]);

  const filtered = invoices.filter((i) => !statusFilter || i.status === statusFilter).slice(0, 20);

  const exportCsv = () => {
    downloadCsv(
      'denhub_invoices_demo.csv',
      invoices.slice(0, 50).map((i) => ({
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
        title="Tài chính, thu ngân & sổ cái (500 hóa đơn mẫu)"
        subtitle="Tính toán số nguyên VNĐ an toàn, lưu vết giao dịch bất biến. Không tuyên bố tuân thủ chuẩn mực kế toán pháp lý khi chưa kiểm định."
        action={
          <Button size="sm" variant="secondary" onClick={exportCsv}>
            <Download className="w-3.5 h-3.5" /> Xuất CSV sổ hóa đơn
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Tổng giá trị hóa đơn" value={formatVnd(totals.billed, locale)} note="500 hóa đơn năm 2026 (mẫu)" />
        <StatCell label="Đã thực thu" value={formatVnd(totals.collected, locale)} note="Tách biệt với báo giá dự toán" />
        <StatCell label="Công nợ phải thu (AR)" value={formatVnd(totals.ar, locale)} note="Hóa đơn chưa trả & trả một phần" />
        <StatCell label="Kết nối hóa đơn điện tử" value="Chờ cấu hình" note="e-Invoice Adapter sẵn sàng" />
      </div>

      {/* 12-Month Real Derived Chart */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
        <h3 className="text-sm font-semibold text-[#0F2233] mb-4">Doanh thu & chi phí vận hành 12 tháng (dữ liệu tổng hợp từ hóa đơn mẫu)</h3>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dataset.financialSeries} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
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
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 px-2 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded">
            <option value="">Tất cả trạng thái</option>
            <option value="unpaid">Chưa thanh toán</option>
            <option value="partial">Thanh toán một phần</option>
            <option value="paid">Đã thanh toán</option>
            <option value="refunded">Hoàn tiền</option>
          </select>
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
                          onClick={() => createInvoicePayment(inv.id, remain, 'cash')}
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
    </div>
  );
};
