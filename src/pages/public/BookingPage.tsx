import React, { useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { CheckCircle2, AlertTriangle, Lock } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { checkRealPatientIntakeGate } from '../../services/supabaseDataClient';
import { AUTHORITATIVE_SLOTS, DentalAvailabilityService, getTodayVietnamDate } from '../../services/geo/availabilityService';
import { Button, SectionHeading } from '../../components/ui/Primitives';

const bookingSchema = z.object({
  patientName: z.string().min(2, 'Vui lòng nhập họ tên người bệnh (tối thiểu 2 ký tự).'),
  phone: z.string().min(8, 'Số điện thoại không hợp lệ.'),
  date: z.string().min(10, 'Vui lòng chọn ngày khám.'),
  startTime: z.string().min(5, 'Vui lòng chọn khung giờ.'),
});

export const BookingPage: React.FC = () => {
  const { dataset, appointments, patients, bookAppointment, registerPatient, navigate, locale, tr, envMode } = useDenhub();
  const [intakeGate, setIntakeGate] = useState<{ locked: boolean; reason: string }>({
    locked: envMode === 'PRODUCTION',
    reason: locale === 'vi'
      ? 'Đang khóa tiếp nhận hồ sơ bệnh nhân thật cho đến khi hoàn tất kiểm tra bảo mật, RLS và tuân thủ pháp lý.'
      : 'Real patient intake is locked pending security audit, RLS verification, and legal compliance sign-off.',
  });

  useEffect(() => {
    if (envMode !== 'PRODUCTION') {
      setIntakeGate({ locked: false, reason: '' });
      return;
    }
    let cancelled = false;
    checkRealPatientIntakeGate().then((res) => {
      if (!cancelled) setIntakeGate({ locked: res.locked, reason: res.reason });
    });
    return () => {
      cancelled = true;
    };
  }, [envMode]);
  const params = new URLSearchParams(window.location.search);

  const initialBranch = params.get('branchId') || dataset.branches[0].id;
  const [branchId, setBranchId] = useState(initialBranch);
  const [serviceId, setServiceId] = useState(params.get('serviceId') || dataset.services[0].id);
  const [practitionerId, setPractitionerId] = useState(params.get('doctorId') || dataset.practitioners[0].id);
  const [chairId, setChairId] = useState(() => dataset.chairs.find((c) => c.branchId === initialBranch)?.id || dataset.chairs[0].id);
  const [date, setDate] = useState(() => getTodayVietnamDate());
  const [startTime, setStartTime] = useState('10:30');
  const [patientMode, setPatientMode] = useState<'existing' | 'new'>('existing');
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || '');
  const [patientName, setPatientName] = useState('Trần Gia Huy (Mẫu)');
  const [phone, setPhone] = useState('0908123456');
  const [notes, setNotes] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  const branchChairs = useMemo(() => dataset.chairs.filter((c) => c.branchId === branchId), [branchId, dataset.chairs]);
  const branchDoctors = useMemo(() => {
    const local = dataset.practitioners.filter((d) => d.branchId === branchId);
    return local.length > 0 ? local : dataset.practitioners.slice(0, 12);
  }, [branchId, dataset.practitioners]);
  const selectedService = dataset.services.find((s) => s.id === serviceId) || dataset.services[0];
  const selectedBranch = dataset.branches.find((b) => b.id === branchId) || dataset.branches[0];

  const isSlotTaken = (slot: string) =>
    DentalAvailabilityService.hasSlotConflict(appointments, { date, startTime: slot, practitionerId, chairId });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (envMode === 'PRODUCTION' && intakeGate.locked) {
      setErrorMsg(intakeGate.reason);
      return;
    }
    if (!consentChecked) {
      setErrorMsg(locale === 'vi'
        ? 'Vui lòng xác nhận đồng thuận điều kiện đặt lịch và chính sách riêng tư.'
        : 'Please accept the booking terms and privacy policy.');
      return;
    }

    let patientId = selectedPatientId;
    if (patientMode === 'new') {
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
      patientId = createdPt.id;
    }

    const res = bookAppointment({
      organizationId: selectedBranch.organizationId,
      branchId: selectedBranch.id,
      patientId,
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
            {date} lúc {startTime} tại {selectedBranch.name}. Email xác nhận (đã lọc dữ liệu nhạy cảm) đã được ghi nhận vào Trung tâm thông báo.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button onClick={() => navigate('/account')}>Xem trong Patient 360</Button>
            <Button variant="secondary" onClick={() => navigate('/workspace/clinic')}>Xem lịch tại phòng khám</Button>
            <Button variant="ghost" onClick={() => navigate('/workspace/communications')}>Xem thông báo</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="Đặt lịch khám trực tuyến"
        subtitle="Đồng bộ trực tiếp với DentalAvailabilityService: tự động kiểm tra trùng giờ theo bác sĩ và ghế nha khoa."
      />

      <form onSubmit={handleSubmit} className="bg-white border border-[#D6E2E4] rounded-md p-6 space-y-6">
        {envMode === 'PRODUCTION' && intakeGate.locked && (
          <div className="flex items-start gap-2.5 p-4 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-sm text-[#92400E]">
            <Lock className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                {locale === 'vi' ? 'Chế độ Production đang khóa tiếp nhận bệnh nhân thật' : 'Production real patient intake is locked'}
              </p>
              <p className="text-xs mt-1">{intakeGate.reason}</p>
            </div>
          </div>
        )}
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
              Phòng khám / Chi nhánh ({dataset.branches.length} cơ sở)
              <select
                value={branchId}
                onChange={(e) => {
                  const id = e.target.value;
                  setBranchId(id);
                  const c = dataset.chairs.find((ch) => ch.branchId === id);
                  if (c) setChairId(c.id);
                  const dr = dataset.practitioners.find((d) => d.branchId === id);
                  if (dr) setPractitionerId(dr.id);
                }}
                className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md"
              >
                {dataset.branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name} — {b.city}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-[#3E5163]">
              Dịch vụ dự kiến ({dataset.services.length} nhóm)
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
                {branchDoctors.map((d) => (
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

          <p className="text-xs text-[#5D6F80] mb-2">Chọn khung giờ (ô ghi &quot;Kín&quot; được chặn tự động chống trùng lịch):</p>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {AUTHORITATIVE_SLOTS.map((slot) => {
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

        <div className="pt-4 border-t border-[#EFF7F6] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#0F2233]">3. {tr('bookingStep3')}</h2>
            <div className="flex gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setPatientMode('existing')}
                className={`px-2.5 py-1 rounded border cursor-pointer ${patientMode === 'existing' ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white text-[#3E5163] border-[#D6E2E4]'}`}
              >
                Hồ sơ có sẵn / Gia đình
              </button>
              <button
                type="button"
                onClick={() => setPatientMode('new')}
                className={`px-2.5 py-1 rounded border cursor-pointer ${patientMode === 'new' ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white text-[#3E5163] border-[#D6E2E4]'}`}
              >
                Người bệnh mới
              </button>
            </div>
          </div>

          {patientMode === 'existing' ? (
            <label className="block text-xs text-[#3E5163]">
              Chọn hồ sơ người bệnh được ủy quyền
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md"
              >
                {patients.slice(0, 12).map((p) => (
                  <option key={p.id} value={p.id}>{p.code} — {p.fullName} ({p.phone})</option>
                ))}
              </select>
            </label>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="text-xs text-[#3E5163]">
                Họ tên người bệnh
                <input value={patientName} onChange={(e) => setPatientName(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md" />
              </label>
              <label className="text-xs text-[#3E5163]">
                Số điện thoại liên hệ
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md" />
              </label>
            </div>
          )}

          <label className="block text-xs text-[#3E5163]">
            Ghi chú triệu chứng (không nhập thông tin nhạy cảm thật)
            <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ví dụ: Ê buốt nhẹ khi ăn đồ lạnh..." className="mt-1 w-full h-10 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md" />
          </label>

          <label className="flex items-start gap-2.5 p-3 bg-[#F7FAFA] border border-[#D6E2E4] rounded-md text-xs text-[#3E5163] cursor-pointer">
            <input type="checkbox" checked={consentChecked} onChange={(e) => setConsentChecked(e.target.checked)} className="mt-0.5" />
            <span>
              Tôi đồng ý với điều kiện đặt lịch, chính sách hủy/đổi trước 4 giờ và cho phép phòng khám liên hệ xác nhận lịch hẹn mẫu (không gửi dữ liệu bệnh án nhạy cảm qua email/SMS).
            </span>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#D6E2E4]">
          <p className="text-xs text-[#5D6F80]">
            Dự toán khám ban đầu: <span className="font-mono font-semibold text-[#0F2233]">{formatVnd(selectedService.priceMinVnd, locale)}+</span> · Không yêu cầu đặt cọc bắt buộc cho khám tổng quát.
          </p>
          <Button type="submit" disabled={envMode === 'PRODUCTION' && intakeGate.locked}>
            {envMode === 'PRODUCTION' && intakeGate.locked
              ? (locale === 'vi' ? 'Đang khóa ở Production' : 'Locked in Production')
              : `${tr('confirm')} đặt lịch`}
          </Button>
        </div>
      </form>
    </div>
  );
};
