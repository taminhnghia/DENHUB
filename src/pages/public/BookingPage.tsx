import React, { useMemo, useState } from 'react';
import { z } from 'zod';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, SectionHeading } from '../../components/ui/Primitives';

const bookingSchema = z.object({
  patientName: z.string().min(2, 'Vui lòng nhập họ tên người bệnh (tối thiểu 2 ký tự).'),
  phone: z.string().min(8, 'Số điện thoại không hợp lệ.'),
  date: z.string().min(10, 'Vui lòng chọn ngày khám.'),
  startTime: z.string().min(5, 'Vui lòng chọn khung giờ.'),
});

const TIME_SLOTS = ['08:30', '09:30', '10:30', '13:30', '14:30', '15:30', '16:30', '18:00'];

export const BookingPage: React.FC = () => {
  const { dataset, appointments, bookAppointment, registerPatient, navigate, locale, tr } = useDenhub();
  const params = new URLSearchParams(window.location.search);

  const [branchId, setBranchId] = useState(params.get('branchId') || dataset.branches[0].id);
  const [serviceId, setServiceId] = useState(params.get('serviceId') || dataset.services[0].id);
  const [practitionerId, setPractitionerId] = useState(params.get('doctorId') || dataset.practitioners[0].id);
  const [chairId, setChairId] = useState(() => dataset.chairs.find((c) => c.branchId === (params.get('branchId') || dataset.branches[0].id))?.id || dataset.chairs[0].id);
  const [date, setDate] = useState('2026-12-26');
  const [startTime, setStartTime] = useState('10:30');
  const [patientName, setPatientName] = useState('Trần Gia Huy (Mẫu)');
  const [phone, setPhone] = useState('0908123456');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  const branchChairs = useMemo(() => dataset.chairs.filter((c) => c.branchId === branchId), [branchId, dataset.chairs]);
  const selectedService = dataset.services.find((s) => s.id === serviceId) || dataset.services[0];
  const selectedBranch = dataset.branches.find((b) => b.id === branchId) || dataset.branches[0];

  const isSlotTaken = (slot: string) =>
    appointments.some(
      (a) =>
        a.status !== 'cancelled' &&
        a.date === date &&
        a.startTime === slot &&
        (a.practitionerId === practitionerId || a.chairId === chairId),
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const parsed = bookingSchema.safeParse({ patientName, phone, date, startTime });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0].message);
      return;
    }
    const createdPt = registerPatient({
      organizationId: selectedBranch.organizationId,
      branchId: selectedBranch.id,
      fullName: patientName.trim(),
      dob: '1992-05-15',
      gender: 'M',
      phone: phone.trim(),
      email: 'booking@demo.denhub.local',
      city: selectedBranch.city,
      allergies: [],
      medicalHistory: [],
      membershipTier: 'standard',
      marketingConsent: false,
      photoPublicConsent: false,
    });
    const res = bookAppointment({
      organizationId: selectedBranch.organizationId,
      branchId: selectedBranch.id,
      patientId: createdPt.id,
      practitionerId,
      chairId,
      serviceId,
      date,
      startTime,
      durationMin: selectedService.durationMin,
      source: 'consumer_portal',
      notes,
    });
    if (!res.ok) {
      setErrorMsg(res.error || tr('conflictError'));
      return;
    }
    setConfirmedCode(res.appointment?.id || 'APT-DEMO');
  };

  if (confirmedCode) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-white border border-[#D6E2E4] rounded-md p-8 text-center">
          <CheckCircle2 className="w-10 h-10 text-[#117A54] mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#0F2233]">Đặt lịch thành công (Dữ liệu mẫu)</h1>
          <p className="text-sm text-[#3E5163] mt-2">
            Mã lịch hẹn: <span className="font-mono font-semibold text-[#0B4F54]">{confirmedCode}</span>
          </p>
          <p className="text-xs text-[#5D6F80] mt-2">
            {date} lúc {startTime} tại {selectedBranch.name}. Email/SMS xác nhận đã được mô phỏng cục bộ.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button onClick={() => navigate('/account')}>Xem trong Patient 360</Button>
            <Button variant="secondary" onClick={() => navigate('/workspace/clinic')}>Xem lịch tại phòng khám</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="Đặt lịch khám trực tuyến"
        subtitle="Hệ thống tự động kiểm tra trùng giờ theo cả bác sĩ điều trị và ghế nha khoa trước khi ghi nhận."
      />

      <form onSubmit={handleSubmit} className="bg-white border border-[#D6E2E4] rounded-md p-6 space-y-6">
        {errorMsg && (
          <div className="flex items-start gap-2 p-3.5 rounded-md bg-[#FEF3F2] border border-[#FECDCA] text-sm text-[#B42318]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div>
          <h2 className="text-sm font-semibold text-[#0F2233] mb-3">1. {tr('bookingStep1')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="text-xs text-[#3E5163]">
              Phòng khám / Chi nhánh
              <select
                value={branchId}
                onChange={(e) => {
                  const id = e.target.value;
                  setBranchId(id);
                  const c = dataset.chairs.find((ch) => ch.branchId === id);
                  if (c) setChairId(c.id);
                }}
                className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md"
              >
                {dataset.branches.slice(0, 12).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-[#3E5163]">
              Dịch vụ dự kiến
              <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md">
                {dataset.services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {locale === 'vi' ? s.nameVi : s.nameEn} ({formatVnd(s.priceMinVnd, locale)}+)
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFF7F6]">
          <h2 className="text-sm font-semibold text-[#0F2233] mb-3">2. {tr('bookingStep2')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <label className="text-xs text-[#3E5163]">
              Bác sĩ phụ trách
              <select value={practitionerId} onChange={(e) => setPractitionerId(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md">
                {dataset.practitioners.slice(0, 20).map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-[#3E5163]">
              Ghế điều trị
              <select value={chairId} onChange={(e) => setChairId(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md">
                {branchChairs.map((c) => (
                  <option key={c.id} value={c.id}>{c.roomCode} · {c.name}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-[#3E5163]">
              Ngày khám
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md" />
            </label>
          </div>

          <p className="text-xs text-[#5D6F80] mb-2">Chọn khung giờ (các ô ghi &quot;Kín&quot; sẽ tự động chặn trùng lịch):</p>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {TIME_SLOTS.map((slot) => {
              const taken = isSlotTaken(slot);
              const selected = startTime === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setStartTime(slot)}
                  className={`py-2 px-1 text-xs font-mono rounded-md border cursor-pointer tabular-nums ${
                    selected
                      ? 'bg-[#0B4F54] text-white border-[#0B4F54]'
                      : taken
                      ? 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]'
                      : 'bg-white text-[#0F2233] border-[#D6E2E4] hover:border-[#0B4F54]'
                  }`}
                >
                  {slot}
                  {taken && <span className="block text-[10px] font-sans">Kín</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFF7F6]">
          <h2 className="text-sm font-semibold text-[#0F2233] mb-3">3. {tr('bookingStep3')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="text-xs text-[#3E5163]">
              Họ tên người bệnh
              <input value={patientName} onChange={(e) => setPatientName(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md" />
            </label>
            <label className="text-xs text-[#3E5163]">
              Số điện thoại liên hệ
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md" />
            </label>
            <label className="text-xs text-[#3E5163] md:col-span-2">
              Ghi chú triệu chứng (không nhập thông tin nhạy cảm thật)
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ví dụ: Ê buốt nhẹ khi ăn đồ lạnh..." className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md" />
            </label>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#D6E2E4]">
          <p className="text-xs text-[#5D6F80]">
            Dự toán khám ban đầu: <span className="font-mono font-semibold text-[#0F2233]">{formatVnd(selectedService.priceMinVnd, locale)}+</span> · Thanh toán trực tiếp tại phòng khám (không thu phí ẩn).
          </p>
          <Button type="submit">{tr('confirm')} đặt lịch</Button>
        </div>
      </form>
    </div>
  );
};
