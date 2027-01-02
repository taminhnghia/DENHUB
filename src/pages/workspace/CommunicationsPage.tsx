import React, { useState } from 'react';
import { Bell, Check, Send, ShieldCheck } from 'lucide-react';
import { useDenhub } from '../../services/store';
import { sanitizeNotificationText } from '../../services/adapters';
import {
  getPushPermissionState,
  requestBrowserPushPermission,
  showSafeLocalNotification,
  type PushPermissionState,
} from '../../services/pushNotifications';
import type { NotificationItem } from '../../types/denhub';
import { Button, SectionHeading, StatCell } from '../../components/ui/Primitives';

const CHANNEL_LABEL: Record<NotificationItem['channel'], string> = {
  in_app: 'Trong ứng dụng',
  email_sim: 'Email (Mô phỏng)',
  sms_sim: 'SMS (Mô phỏng)',
};

export const CommunicationsPage: React.FC = () => {
  const { notifications, markNotificationRead, sendNotification, pushToast } = useDenhub();
  const [pushState, setPushState] = useState<PushPermissionState>(() => getPushPermissionState());
  const [channelFilter, setChannelFilter] = useState('');
  const [channel, setChannel] = useState<NotificationItem['channel']>('email_sim');
  const [category, setCategory] = useState<NotificationItem['category']>('appointment');
  const [recipient, setRecipient] = useState('patient-demo@denhub.local');
  const [title, setTitle] = useState('Nhắc lịch tái khám nha khoa');
  const [body, setBody] = useState('Kính mời quý khách đến đúng giờ. Chẩn đoán: K02.1 sâu răng. Dị ứng: Penicillin.');

  const handleEnablePush = async () => {
    const state = await requestBrowserPushPermission();
    setPushState(state);
    if (state === 'granted') {
      showSafeLocalNotification('DENHUB', 'Đã bật thông báo đẩy (ẩn dữ liệu lâm sàng).');
      pushToast('Đã cấp quyền thông báo đẩy trên trình duyệt.', 'ok');
    } else if (state === 'denied') {
      pushToast('Trình duyệt đã chặn thông báo đẩy.', 'warn');
    }
  };

  const filtered = notifications.filter((n) => !channelFilter || n.channel === channelFilter);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const previewSanitized = sanitizeNotificationText(body);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    sendNotification({
      channel,
      category,
      recipient: recipient.trim() || 'demo-recipient',
      title: title.trim(),
      body: body.trim(),
    });
    setTitle('');
    setBody('');
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Trung tâm thông báo & giao tiếp (Communications)"
        subtitle="Quản lý thông báo trong ứng dụng, email và SMS mô phỏng. Tự động ẩn dữ liệu lâm sàng nhạy cảm khỏi kênh ngoài."
      />

      <div className="bg-[#EFF7F6] border border-[#D6E2E4] rounded-md px-4 py-2.5 text-xs text-[#3E5163] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0B4F54] shrink-0" />
          <span>Bộ lọc riêng tư (sanitizeNotificationText) tự động ẩn mã ICD-10, chẩn đoán, dị ứng và đơn thuốc trước khi gửi qua Email/SMS/Push.</span>
        </div>
        <Button size="sm" variant="secondary" onClick={handleEnablePush} disabled={pushState === 'granted' || pushState === 'unsupported'}>
          {pushState === 'granted' ? 'Push đã bật' : pushState === 'unsupported' ? 'Trình duyệt không hỗ trợ' : 'Bật thông báo đẩy'}
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Tổng thông báo" value={notifications.length} note="Lưu cục bộ trên phiên mẫu" />
        <StatCell label="Chưa đọc" value={unreadCount} note="Đồng bộ huy hiệu chuông sidebar" />
        <StatCell label="Email / SMS thật" value="Chờ cấu hình" note="Cần SMTP/Resend hoặc SMS VN" />
        <StatCell label="Bảo vệ dữ liệu y tế" value="Bật" note="100% thông điệp đã lọc PII nhạy cảm" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Notifications feed */}
        <div className="lg:col-span-7 bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
          <div className="p-3.5 border-b border-[#D6E2E4] flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#0F2233] flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-[#0B4F54]" /> Hộp thư thông báo ({filtered.length})
            </span>
            <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)} className="h-8 px-2 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded">
              <option value="">Tất cả kênh</option>
              <option value="in_app">Trong ứng dụng</option>
              <option value="email_sim">Email (Mô phỏng)</option>
              <option value="sms_sim">SMS (Mô phỏng)</option>
            </select>
          </div>
          <div className="divide-y divide-[#EFF7F6] max-h-[520px] overflow-y-auto">
            {filtered.map((item) => (
              <div key={item.id} className={`p-4 text-xs ${item.read ? 'bg-white' : 'bg-[#F7FAFA]'}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#0F2233]">{item.title}</p>
                    <p className="text-[11px] font-mono text-[#5D6F80] mt-0.5">
                      {CHANNEL_LABEL[item.channel]} · Tới: {item.recipient} · {item.createdAt.slice(0, 16).replace('T', ' ')}
                    </p>
                  </div>
                  {!item.read ? (
                    <Button size="sm" variant="secondary" onClick={() => markNotificationRead(item.id)}>
                      <Check className="w-3 h-3" /> Đã đọc
                    </Button>
                  ) : (
                    <span className="text-[11px] text-[#5D6F80]">Đã xem</span>
                  )}
                </div>
                <p className="mt-2 text-[#3E5163] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Simulated dispatch form */}
        <form onSubmit={handleSend} className="lg:col-span-5 bg-white border border-[#D6E2E4] rounded-md p-5 space-y-3 text-xs h-fit">
          <h3 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
            <Send className="w-4 h-4 text-[#0B4F54]" /> Gửi thử thông báo mô phỏng
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              Kênh gửi
              <select value={channel} onChange={(e) => setChannel(e.target.value as NotificationItem['channel'])} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-xs">
                <option value="email_sim">Email (Mô phỏng)</option>
                <option value="sms_sim">SMS (Mô phỏng)</option>
                <option value="in_app">Trong ứng dụng</option>
              </select>
            </label>
            <label className="block">
              Nhóm sự kiện
              <select value={category} onChange={(e) => setCategory(e.target.value as NotificationItem['category'])} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-xs">
                <option value="appointment">Lịch hẹn</option>
                <option value="treatment">Điều trị</option>
                <option value="payment">Thanh toán</option>
                <option value="lab">Labo</option>
                <option value="system">Hệ thống</option>
              </select>
            </label>
          </div>
          <label className="block">
            Người nhận (email/SĐT mẫu)
            <input value={recipient} onChange={(e) => setRecipient(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm" />
          </label>
          <label className="block">
            Tiêu đề
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm" />
          </label>
          <label className="block">
            Nội dung gốc (thử nhập mã K02.1 hoặc &quot;Dị ứng: ...&quot;)
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} className="mt-1 w-full p-2.5 border border-[#D6E2E4] rounded text-sm" />
          </label>
          <div className="p-2.5 bg-[#EFF7F6] border border-[#D6E2E4] rounded">
            <p className="text-[11px] font-semibold text-[#0B4F54]">Xem trước sau khi lọc dữ liệu nhạy cảm:</p>
            <p className="text-[11px] text-[#3E5163] mt-1">{previewSanitized || '—'}</p>
          </div>
          <Button type="submit" className="w-full" disabled={!title.trim() || !body.trim()}>Gửi vào hàng đợi mô phỏng</Button>
        </form>
      </div>
    </div>
  );
};
