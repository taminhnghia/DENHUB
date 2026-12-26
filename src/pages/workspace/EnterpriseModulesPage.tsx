import React, { useState } from 'react';
import { ShieldAlert, Send } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, SectionHeading } from '../../components/ui/Primitives';

export const CrmPage: React.FC = () => {
  const { dataset, toggleLeadConsent } = useDenhub();
  return (
    <div className="space-y-6">
      <SectionHeading
        title="CRM & Chăm sóc khách hàng"
        subtitle="Yêu cầu sự đồng thuận rõ ràng trước khi gửi chiến dịch tiếp thị hoặc nhắc nhở khuyến mãi."
      />
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <table className="w-full text-xs min-w-[680px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-3 px-4">Khách hàng tiềm năng</th>
              <th className="py-3 px-4">Quan tâm</th>
              <th className="py-3 px-4">Nguồn</th>
              <th className="py-3 px-4">Giai đoạn</th>
              <th className="py-3 px-4">Đồng thuận nhận tin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {dataset.crmLeads.map((ld) => (
              <tr key={ld.id}>
                <td className="py-3 px-4 font-medium text-[#0F2233]">{ld.name}<span className="block font-mono text-[11px] text-[#5D6F80]">{ld.phone}</span></td>
                <td className="py-3 px-4">{ld.interest}</td>
                <td className="py-3 px-4">{ld.source}</td>
                <td className="py-3 px-4 font-medium text-[#0B4F54]">{ld.stage}</td>
                <td className="py-3 px-4">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked={ld.consentMarketing} onChange={(e) => toggleLeadConsent(ld.id, e.target.checked)} />
                    <span>{ld.consentMarketing ? 'Đã đồng ý' : 'Đã từ chối'}</span>
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const HrPage: React.FC = () => {
  const { dataset } = useDenhub();
  return (
    <div className="space-y-6">
      <SectionHeading
        title="Nhân sự, lịch làm việc & theo dõi hạn chứng chỉ"
        subtitle="Chỉ số chất lượng lâm sàng luôn được tách bạch với chỉ tiêu hiệu suất thương mại."
      />
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <table className="w-full text-xs min-w-[700px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-3 px-4">Bác sĩ / Nhân sự</th>
              <th className="py-3 px-4">Chức danh</th>
              <th className="py-3 px-4">Mã chứng chỉ (Giả lập)</th>
              <th className="py-3 px-4">Ngày hết hạn</th>
              <th className="py-3 px-4">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {dataset.practitioners.slice(0, 15).map((dr) => {
              const soon = dr.licenseExpiresAt.startsWith('2027-01');
              return (
                <tr key={dr.id}>
                  <td className="py-3 px-4 font-medium text-[#0F2233]">{dr.name}</td>
                  <td className="py-3 px-4">{dr.title}</td>
                  <td className="py-3 px-4 font-mono">{dr.licenseCode}</td>
                  <td className="py-3 px-4 font-mono tabular-nums">{dr.licenseExpiresAt}</td>
                  <td className="py-3 px-4">
                    <span className={soon ? 'text-[#A65C08] font-medium' : 'text-[#117A54]'}>
                      {soon ? 'Sắp hết hạn gia hạn' : 'Còn hiệu lực (mẫu)'}
                    </span>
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

export const InsurancePage: React.FC = () => {
  const { insuranceClaims, reviewInsuranceClaim, locale } = useDenhub();
  return (
    <div className="space-y-6">
      <SectionHeading
        title="Đối soát bảo hiểm & bồi thường"
        subtitle="Không bao giờ tự động phê duyệt hồ sơ bồi thường; mọi quyết định phải qua chuyên viên thẩm định."
      />
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <table className="w-full text-xs min-w-[780px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-3 px-4">Mã hồ sơ</th>
              <th className="py-3 px-4">Bệnh nhân / Đơn vị bảo hiểm</th>
              <th className="py-3 px-4 text-right">Số tiền yêu cầu</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4">Ghi chú thẩm định</th>
              <th className="py-3 px-4 text-right">Thao tác thủ công</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {insuranceClaims.map((cl) => (
              <tr key={cl.id}>
                <td className="py-3 px-4 font-mono">{cl.policyCode}</td>
                <td className="py-3 px-4 font-medium text-[#0F2233]">{cl.patientName}<span className="block text-[11px] font-normal text-[#5D6F80]">{cl.providerName}</span></td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{formatVnd(cl.amountVnd, locale)}</td>
                <td className="py-3 px-4 font-medium">{cl.status}</td>
                <td className="py-3 px-4 text-[#3E5163]">{cl.reviewerNote}</td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => reviewInsuranceClaim(cl.id, 'under_review', 'Chuyên viên đang đối chiếu hóa đơn gốc.')}>Đang soát</Button>
                    <Button size="sm" onClick={() => reviewInsuranceClaim(cl.id, 'approved_manual', 'Đã thẩm định & duyệt thủ công.')}>Duyệt thủ công</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AiAssistantPage: React.FC = () => {
  const { appointments, inventoryLots, invoices } = useDenhub();
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    {
      role: 'assistant',
      text: 'Xin chào! Đây là Trợ lý AI vận hành DENHUB (Chế độ DEMO cục bộ). Tôi có thể tóm tắt lịch hẹn, cảnh báo tồn kho sắp hết hoặc soạn mẫu thông báo nhắc lịch. Tôi KHÔNG chẩn đoán bệnh, KHÔNG kê đơn thuốc và KHÔNG gửi hồ sơ định danh bệnh nhân ra ngoài.',
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const q = prompt.trim();
    const lowStock = inventoryLots.filter((l) => l.quantity < l.minLevel || l.recalled).length;
    const todayCnt = appointments.filter((a) => a.date === '2026-12-26').length;
    const unpaidCnt = invoices.filter((i) => i.status === 'unpaid' || i.status === 'partial').length;

    let reply = `[Nội dung mô phỏng AI — Cần người dùng xem xét] Tóm tắt vận hành hôm nay: có ${todayCnt} lịch hẹn mẫu ngày 26/12, ${lowStock} lô vật tư cần chú ý (dưới định mức/thu hồi) và ${unpaidCnt} hóa đơn đang chờ thu hoặc trả một phần.`;
    if (/chẩn đoán|thuốc|kê đơn|đau răng|diagnos|prescrib/i.test(q)) {
      reply = '[Cảnh báo an toàn] Trợ lý AI bị nghiêm cấm tự chẩn đoán bệnh lý hoặc kê đơn thuốc. Mọi nhận định lâm sàng bắt buộc do bác sĩ Răng Hàm Mặt có chứng chỉ trực tiếp thăm khám.';
    }
    setMessages((prev) => [...prev, { role: 'user', text: q }, { role: 'assistant', text: reply }]);
    setPrompt('');
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <SectionHeading
        title="Trợ lý AI DENHUB (Chế độ Demo an toàn)"
        subtitle="Gắn nhãn rõ nội dung do AI tạo. Tách biệt hoàn toàn dữ liệu bệnh án định danh."
      />
      <div className="bg-[#FEF3F2] border border-[#FECDCA] rounded-md p-3.5 text-xs text-[#B42318] flex items-start gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <span>Chế độ an toàn: không kết nối nhà cung cấp AI bên ngoài và không gửi dữ liệu y tế cá nhân. Chỉ hỗ trợ tổng hợp vận hành giả lập cục bộ.</span>
      </div>

      <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-3 min-h-[280px] max-h-[420px] overflow-y-auto">
        {messages.map((m, idx) => (
          <div key={idx} className={`p-3 rounded-md text-xs leading-relaxed ${m.role === 'user' ? 'bg-[#EFF7F6] text-[#0F2233] ml-10' : 'bg-[#F7FAFA] border border-[#D6E2E4] text-[#3E5163] mr-10'}`}>
            <p className="font-semibold text-[11px] mb-1">{m.role === 'user' ? 'Bạn' : 'DENHUB AI (Demo)'}</p>
            <p>{m.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Hỏi tóm tắt vận hành, tồn kho FEFO hoặc nhắc lịch..."
          className="flex-1 h-10 px-3 text-sm bg-white border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
        />
        <Button type="submit"><Send className="w-4 h-4" /> Gửi</Button>
      </form>
    </div>
  );
};
