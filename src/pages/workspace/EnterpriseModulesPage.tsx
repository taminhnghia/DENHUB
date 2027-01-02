import React, { useState } from 'react';
import { ShieldAlert, Send } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, SectionHeading } from '../../components/ui/Primitives';
import { getTodayVietnamDate } from '../../services/geo/availabilityService';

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
  const { appointments, inventoryLots, invoices, locale } = useDenhub();
  const [prompt, setPrompt] = useState('');
  const [sending, setSending] = useState(false);
  const [aiStatus, setAiStatus] = useState<'local_safe' | 'gemini_server' | 'not_configured'>('local_safe');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; tag?: string }[]>([
    {
      role: 'assistant',
      tag: 'SAFE_MODE',
      text:
        locale === 'vi'
          ? 'Xin chào! Tôi là Trợ lý AI DENHUB (giáo dục sức khỏe & vận hành). Khi máy chủ bật Gemini tùy chọn (/api/ai/assistant), hệ thống sẽ gọi API an toàn không lưu trữ (store: false). Tôi KHÔNG chẩn đoán bệnh, KHÔNG kê đơn thuốc và KHÔNG nhận dữ liệu định danh bệnh nhân.'
          : 'Hello! I am DENHUB Assistant (oral health education & clinic operations). When optional server-side Gemini (/api/ai/assistant) is configured, prompts run safely without server retention. I NEVER diagnose, prescribe, or handle patient PII.',
    },
  ]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || sending) return;
    const q = prompt.trim();
    setPrompt('');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);

    if (/(chẩn đoán|thuốc|kê đơn|đau răng dữ dội|liều lượng|kháng sinh|diagnos|prescrib|dosage)/i.test(q)) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          tag: 'SAFETY_GUARD',
          text:
            locale === 'vi'
              ? 'Trợ lý AI không được phép tự chẩn đoán bệnh lý hoặc kê đơn thuốc. Mọi nhận định lâm sàng bắt buộc do bác sĩ Răng Hàm Mặt có chứng chỉ trực tiếp thăm khám.'
              : 'DENHUB AI cannot diagnose conditions or prescribe medication. All clinical decisions require an in-person licensed dentist.',
        },
      ]);
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q, locale: locale === 'en' ? 'en' : 'vi' }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          ok?: boolean;
          configured?: boolean;
          reply?: string;
          source?: string;
          error?: string;
        };
        if (res.ok && data.ok && data.reply) {
          setAiStatus(data.source === 'gemini_server' ? 'gemini_server' : 'local_safe');
          setMessages((prev) => [
            ...prev,
            {
              role: 'assistant',
              tag: data.source === 'gemini_server' ? 'GEMINI_SERVER' : 'SAFETY_GUARD',
              text: data.reply || '',
            },
          ]);
          return;
        }
        if (res.status === 503 && data.configured === false) {
          setAiStatus('not_configured');
        }
      }
    } catch {
      setAiStatus('not_configured');
    } finally {
      setSending(false);
    }

    const lowStock = inventoryLots.filter((l) => l.quantity < l.minLevel || l.recalled).length;
    const todayIso = getTodayVietnamDate();
    const todayCnt = appointments.filter((a) => a.date === todayIso).length;
    const unpaidCnt = invoices.filter((i) => i.status === 'unpaid' || i.status === 'partial').length;
    const fallbackText =
      locale === 'vi'
        ? `[Chế độ cục bộ — Gemini tùy chọn chưa bật] Tóm tắt vận hành mẫu: ${todayCnt} lịch hẹn ngày ${todayIso}, ${lowStock} lô vật tư cần chú ý và ${unpaidCnt} hóa đơn chưa tất toán.`
        : `[Local fallback — optional Gemini not configured] Demo ops summary: ${todayCnt} appointments on ${todayIso}, ${lowStock} inventory lots flagged, and ${unpaidCnt} unpaid/partial invoices.`;
    setMessages((prev) => [...prev, { role: 'assistant', tag: 'LOCAL_FALLBACK', text: fallbackText }]);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <SectionHeading
        title={locale === 'vi' ? 'Trợ lý AI DENHUB (Tùy chọn & An toàn)' : 'DENHUB AI Assistant (Optional & Safe)'}
        subtitle={
          locale === 'vi'
            ? `Trạng thái: ${aiStatus === 'gemini_server' ? 'Đã kết nối Gemini máy chủ' : aiStatus === 'not_configured' ? 'NOT_CONFIGURED (chạy cục bộ)' : 'Sẵn sàng kiểm tra /api/ai/assistant'}`
            : `Status: ${aiStatus === 'gemini_server' ? 'Server Gemini active' : aiStatus === 'not_configured' ? 'NOT_CONFIGURED (local fallback)' : 'Ready to call /api/ai/assistant'}`
        }
      />
      <div className="bg-[#FEF3F2] border border-[#FECDCA] rounded-md p-3.5 text-xs text-[#B42318] flex items-start gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          {locale === 'vi'
            ? 'Không chẩn đoán bệnh, không kê đơn thuốc và không nhập tên/SĐT/CCCD/mã bệnh án bệnh nhân. Khi chưa cấu hình Gemini API trên máy chủ, ứng dụng vẫn hoạt động bình thường.'
            : 'No diagnosis, no prescriptions, and do not enter patient names, phones, IDs, or medical record numbers. Core app features continue working when Gemini is not configured.'}
        </span>
      </div>

      <div className="bg-white border border-[#D6E2E4] rounded-md p-4 space-y-3 min-h-[280px] max-h-[420px] overflow-y-auto">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-md text-xs leading-relaxed ${
              m.role === 'user' ? 'bg-[#EFF7F6] text-[#0F2233] ml-10' : 'bg-[#F7FAFA] border border-[#D6E2E4] text-[#3E5163] mr-10'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="font-semibold text-[11px]">{m.role === 'user' ? (locale === 'vi' ? 'Bạn' : 'You') : 'DENHUB AI'}</p>
              {m.tag && <span className="font-mono text-[10px] text-[#5D6F80]">{m.tag}</span>}
            </div>
            <p>{m.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={(e) => void handleSend(e)} className="flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={sending}
          placeholder={
            locale === 'vi'
              ? 'Hỏi kiến thức vệ sinh răng miệng, hướng dẫn đặt lịch hoặc tóm tắt vận hành...'
              : 'Ask oral hygiene education, booking guidance, or ops summary...'
          }
          className="flex-1 h-10 px-3 text-sm bg-white border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
        />
        <Button type="submit" disabled={sending}>
          <Send className="w-4 h-4" /> {sending ? (locale === 'vi' ? 'Đang gửi' : 'Sending') : locale === 'vi' ? 'Gửi' : 'Send'}
        </Button>
      </form>
    </div>
  );
};
