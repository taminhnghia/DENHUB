import React, { useMemo, useState } from 'react';
import { z } from 'zod';
import { UserPlus, Calendar, FileText, QrCode, CalendarClock, Plus, Lock } from 'lucide-react';
import { useDenhub } from '../../services/store';
import { AUTHORITATIVE_SLOTS } from '../../services/geo/availabilityService';
import type { AppointmentStatus } from '../../types/denhub';
import { Button, Modal, SectionHeading, StatCell } from '../../components/ui/Primitives';

const ptSchema = z.object({
  fullName: z.string().min(2, 'Nhập họ tên bệnh nhân'),
  phone: z.string().min(8, 'Số điện thoại chưa hợp lệ'),
  dob: z.string().min(8, 'Chọn ngày sinh'),
});

const STATUS_VI: Record<AppointmentStatus, string> = {
  pending: 'Chờ xác nhận',
  scheduled: 'Đã đặt',
  confirmed: 'Đã xác nhận',
  checked_in: 'Đã check-in',
  waiting: 'Đang chờ khám',
  in_consultation: 'Đang tư vấn',
  in_chair: 'Đang điều trị',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
  rescheduled: 'Đã dời lịch',
  no_show: 'Vắng mặt',
};

export const ClinicOSPage: React.FC = () => {
  const {
    appointments,
    updateAppointmentStatus,
    rescheduleAppointment,
    patients,
    registerPatient,
    dataset,
    medicalRecords,
    createMedicalRecord,
    signMedicalRecord,
    amendMedicalRecord,
    activeBranchId,
    navigate,
    pushToast,
  } = useDenhub();

  const [tab, setTab] = useState<'queue' | 'chairs' | 'patients' | 'ehr'>('queue');
  const [statusFilter, setStatusFilter] = useState('');
  const [branchOnly, setBranchOnly] = useState(false);
  const [regOpen, setRegOpen] = useState(false);
  const [ptName, setPtName] = useState('');
  const [ptPhone, setPtPhone] = useState('');
  const [ptDob, setPtDob] = useState('1995-04-12');
  const [ptAllergy, setPtAllergy] = useState('');
  const [regError, setRegError] = useState('');

  // QR check-in simulation & public queue display
  const [qrOpen, setQrOpen] = useState(false);
  const [qrCodeInput, setQrCodeInput] = useState('');
  const [queueBoardOpen, setQueueBoardOpen] = useState(false);

  // Reschedule modal
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('2026-12-27');
  const [rescheduleSlot, setRescheduleSlot] = useState('09:30');
  const [rescheduleError, setRescheduleError] = useState('');

  // EHR draft creation modal
  const [ehrOpen, setEhrOpen] = useState(false);
  const [ehrPatientId, setEhrPatientId] = useState(patients[0]?.id || 'pt-01');
  const [ehrDiagCode, setEhrDiagCode] = useState('K02.1');
  const [ehrDiagText, setEhrDiagText] = useState('Sâu ngà răng chưa viêm tủy');
  const [ehrComplaint, setEhrComplaint] = useState('Ê buốt nhẹ khi ăn đồ lạnh');
  const [ehrNotes, setEhrNotes] = useState('');
  const [ehrRx, setEhrRx] = useState('Vệ sinh răng miệng kỹ, hẹn tái khám sau 6 tháng');

  // EHR amendment modal
  const [amendRecordId, setAmendRecordId] = useState<string | null>(null);
  const [amendReason, setAmendReason] = useState('');
  const [amendNote, setAmendNote] = useState('');

  const targetBranch = activeBranchId || 'br-01';
  const activeBranchObj = dataset.branches.find((b) => b.id === targetBranch);

  const todayApts = useMemo(
    () =>
      appointments
        .filter((a) => a.date === '2026-12-26' || a.id.startsWith('apt-new-'))
        .filter((a) => (!branchOnly ? true : a.branchId === targetBranch))
        .filter((a) => !statusFilter || a.status === statusFilter)
        .slice(0, 30),
    [appointments, statusFilter, branchOnly, targetBranch],
  );

  const mainChairs = useMemo(
    () => dataset.chairs.filter((c) => c.branchId === targetBranch || (!dataset.chairs.some((x) => x.branchId === targetBranch) && c.branchId === 'br-01')),
    [dataset.chairs, targetBranch],
  );
  const chairUtilPct = Math.round((mainChairs.filter((c) => c.status === 'occupied').length / Math.max(1, mainChairs.length)) * 100);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const res = ptSchema.safeParse({ fullName: ptName, phone: ptPhone, dob: ptDob });
    if (!res.success) {
      setRegError(res.error.issues[0].message);
      return;
    }
    registerPatient({
      organizationId: activeBranchObj?.organizationId || 'org-01',
      branchId: targetBranch,
      fullName: ptName.trim(),
      dob: ptDob,
      gender: 'F',
      phone: ptPhone.trim(),
      email: 'newpatient@demo.denhub.local',
      city: activeBranchObj?.city || 'TP. Hồ Chí Minh',
      allergies: ptAllergy.trim() ? [ptAllergy.trim()] : [],
      medicalHistory: [],
      membershipTier: 'standard',
      marketingConsent: false,
      photoPublicConsent: false,
    });
    setRegOpen(false);
    setPtName('');
    setPtPhone('');
    setPtAllergy('');
    setRegError('');
  };

  const handleQrCheckIn = () => {
    const q = qrCodeInput.trim().toLowerCase();
    const match = todayApts.find((a) => {
      const pt = patients.find((p) => p.id === a.patientId);
      return a.id.toLowerCase() === q || pt?.code.toLowerCase() === q || pt?.phone.replace(/\s+/g, '').includes(q);
    });
    if (!match) {
      pushToast('Không tìm thấy lịch hẹn khớp mã QR / mã BN hôm nay.', 'warn');
      return;
    }
    updateAppointmentStatus(match.id, 'checked_in');
    setQrCodeInput('');
    setQrOpen(false);
  };

  const handleCreateEhr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ehrNotes.trim()) return;
    createMedicalRecord({
      organizationId: activeBranchObj?.organizationId || 'org-01',
      patientId: ehrPatientId,
      practitionerId: dataset.practitioners.find((d) => d.branchId === targetBranch)?.id || 'dr-01',
      encounterDate: '2026-12-26',
      diagnosisCode: ehrDiagCode.trim() || 'K00.0',
      diagnosisText: ehrDiagText.trim() || 'Khám tổng quát',
      chiefComplaint: ehrComplaint.trim() || 'Khám định kỳ',
      clinicalNotes: ehrNotes.trim(),
      prescriptionSummary: ehrRx.trim() || 'Theo dõi định kỳ',
    });
    setEhrOpen(false);
    setEhrNotes('');
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Điều hành phòng khám (Clinic OS)"
        subtitle={`Quy trình khép kín từ tiếp nhận, hàng chờ ghế máy đến bệnh án điện tử có chữ ký & phụ lục bất biến.${activeBranchObj ? ` Chi nhánh đang chọn: ${activeBranchObj.name}.` : ''}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setQueueBoardOpen(true)}>Màn hình chờ (Ẩn PII)</Button>
            <Button size="sm" variant="secondary" onClick={() => setQrOpen(true)}><QrCode className="w-3.5 h-3.5" /> Check-in QR</Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('/booking')}>Đặt lịch / Walk-in</Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/clinical-command')}>Trung tâm lâm sàng</Button>
            <Button size="sm" onClick={() => setRegOpen(true)}><UserPlus className="w-3.5 h-3.5" /> Tiếp nhận bệnh nhân</Button>
          </div>
        }
      />

      {/* Operational KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Lịch hẹn hôm nay (26/12)" value={todayApts.length} note="Tự động kiểm tra trùng ghế & BS" />
        <StatCell label="Đang chờ / trong ghế" value={todayApts.filter((a) => ['checked_in', 'waiting', 'in_consultation', 'in_chair'].includes(a.status)).length} note={`Công suất ghế: ${chairUtilPct}%`} />
        <StatCell label="Hồ sơ bệnh nhân mẫu" value={patients.length} note="Có phân tách tenant theo tổ chức" />
        <StatCell label="Bệnh án đã ký khóa" value={`${medicalRecords.filter((m) => m.signed).length}/${medicalRecords.length}`} note="Không ghi đè bản gốc đã ký" />
      </div>

      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E2E4] pb-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'queue', label: 'Hàng chờ & Lịch hẹn' },
            { id: 'chairs', label: 'Ghế & Phòng điều trị' },
            { id: 'patients', label: 'Danh bạ bệnh nhân' },
            { id: 'ehr', label: 'Bệnh án điện tử (EHR)' },
          ].map((tb) => (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id as typeof tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                tab === tb.id ? 'bg-[#0B4F54] text-white' : 'bg-white border border-[#D6E2E4] text-[#3E5163]'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>
        {tab === 'queue' && (
          <label className="inline-flex items-center gap-1.5 text-xs text-[#3E5163] cursor-pointer">
            <input type="checkbox" checked={branchOnly} onChange={(e) => setBranchOnly(e.target.checked)} className="accent-[#0B4F54]" />
            Chỉ chi nhánh hiện tại
          </label>
        )}
      </div>

      {tab === 'queue' && (
        <div className="bg-white border border-[#D6E2E4] rounded-md">
          <div className="p-3.5 border-b border-[#D6E2E4] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#3E5163]">
              <Calendar className="w-4 h-4 text-[#0B4F54]" />
              <span>Lịch làm việc ngày 26/12/2026 & lịch mới đặt ({todayApts.length})</span>
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 px-2 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded">
              <option value="">Tất cả trạng thái</option>
              {(Object.keys(STATUS_VI) as AppointmentStatus[]).map((st) => (
                <option key={st} value={st}>{STATUS_VI[st]}</option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[880px]">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2.5 px-4">Ngày / Giờ</th>
                  <th className="py-2.5 px-4">Bệnh nhân</th>
                  <th className="py-2.5 px-4">Dịch vụ</th>
                  <th className="py-2.5 px-4">Bác sĩ</th>
                  <th className="py-2.5 px-4">Trạng thái</th>
                  <th className="py-2.5 px-4 text-right">Cập nhật luồng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                {todayApts.map((apt) => {
                  const pt = patients.find((p) => p.id === apt.patientId);
                  const srv = dataset.services.find((s) => s.id === apt.serviceId);
                  const dr = dataset.practitioners.find((d) => d.id === apt.practitionerId);
                  const canAdvance = !['completed', 'cancelled', 'no_show'].includes(apt.status);
                  return (
                    <tr key={apt.id} className="hover:bg-[#F7FAFA]">
                      <td className="py-2.5 px-4 font-mono tabular-nums">
                        {apt.startTime}
                        <span className="block text-[11px] text-[#5D6F80]">{apt.date}</span>
                      </td>
                      <td className="py-2.5 px-4 font-medium text-[#0F2233]">
                        {pt?.fullName || apt.patientId}
                        <span className="block text-[11px] font-mono text-[#5D6F80]">{pt?.code}</span>
                      </td>
                      <td className="py-2.5 px-4 text-[#3E5163]">{srv?.nameVi}</td>
                      <td className="py-2.5 px-4 text-[#3E5163]">{dr?.name}</td>
                      <td className="py-2.5 px-4 font-medium text-[#0B4F54]">{STATUS_VI[apt.status]}</td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1">
                          {['pending', 'scheduled', 'confirmed', 'rescheduled'].includes(apt.status) ? (
                            <Button size="sm" variant="secondary" onClick={() => updateAppointmentStatus(apt.id, 'checked_in')}>Check-in</Button>
                          ) : null}
                          {apt.status === 'checked_in' ? (
                            <Button size="sm" variant="secondary" onClick={() => updateAppointmentStatus(apt.id, 'waiting')}>Hàng chờ</Button>
                          ) : null}
                          {apt.status === 'waiting' ? (
                            <Button size="sm" variant="secondary" onClick={() => updateAppointmentStatus(apt.id, 'in_consultation')}>Tư vấn</Button>
                          ) : null}
                          {apt.status === 'in_consultation' || apt.status === 'checked_in' ? (
                            <Button size="sm" onClick={() => updateAppointmentStatus(apt.id, 'in_chair')}>Vào ghế</Button>
                          ) : null}
                          {apt.status === 'in_chair' ? (
                            <Button size="sm" onClick={() => updateAppointmentStatus(apt.id, 'completed')}>Hoàn tất</Button>
                          ) : null}
                          {apt.status === 'completed' ? (
                            <Button size="sm" variant="ghost" onClick={() => navigate('/workspace/finance')}>Thu phí</Button>
                          ) : null}
                          {canAdvance && (
                            <>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setRescheduleId(apt.id);
                                  setRescheduleDate(apt.date);
                                  setRescheduleSlot(apt.startTime);
                                  setRescheduleError('');
                                }}
                                title="Dời lịch"
                              >
                                <CalendarClock className="w-3.5 h-3.5" />
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}>Hủy</Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {todayApts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#5D6F80]">Không có lịch hẹn khớp bộ lọc hiện tại.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'chairs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mainChairs.map((ch) => (
            <div key={ch.id} className="bg-white border border-[#D6E2E4] rounded-md p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-[#5D6F80]">Phòng {ch.roomCode}</p>
                <p className="text-base font-semibold text-[#0F2233] mt-0.5">{ch.name}</p>
              </div>
              <span
                className={`text-xs font-medium ${
                  ch.status === 'available' ? 'text-[#117A54]' : ch.status === 'occupied' ? 'text-[#0B4F54]' : ch.status === 'sterilizing' ? 'text-[#A65C08]' : 'text-[#B42318]'
                }`}
              >
                {ch.status === 'available' ? 'Sẵn sàng' : ch.status === 'occupied' ? 'Đang điều trị' : ch.status === 'sterilizing' ? 'Đang khử khuẩn' : 'Bảo trì'}
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === 'patients' && (
        <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
          <table className="w-full text-xs min-w-[680px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2.5 px-4">Mã BN</th>
                <th className="py-2.5 px-4">Họ tên (Mẫu)</th>
                <th className="py-2.5 px-4">Ngày sinh</th>
                <th className="py-2.5 px-4">Dị ứng</th>
                <th className="py-2.5 px-4">Lần khám gần nhất</th>
                <th className="py-2.5 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {patients.slice(0, 20).map((pt) => (
                <tr key={pt.id} className="hover:bg-[#F7FAFA]">
                  <td className="py-2.5 px-4 font-mono">{pt.code}</td>
                  <td className="py-2.5 px-4 font-medium text-[#0F2233]">{pt.fullName}</td>
                  <td className="py-2.5 px-4 tabular-nums">{pt.dob}</td>
                  <td className="py-2.5 px-4 text-[#B42318]">{pt.allergies.join(', ') || '—'}</td>
                  <td className="py-2.5 px-4 tabular-nums">{pt.lastVisit}</td>
                  <td className="py-2.5 px-4 text-right">
                    <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/odontogram')}>Sơ đồ răng</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'ehr' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#5D6F80]">Bản nháp có thể ký khóa bất biến; sau khi ký chỉ được bổ sung phụ lục có dấu thời gian.</p>
            <Button size="sm" onClick={() => setEhrOpen(true)}><Plus className="w-3.5 h-3.5" /> Tạo bản nháp bệnh án</Button>
          </div>
          {medicalRecords.map((mr) => (
            <div key={mr.id} className="bg-white border border-[#D6E2E4] rounded-md p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#EFF7F6]">
                <div>
                  <p className="text-xs font-mono text-[#5D6F80] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> {mr.diagnosisCode} · Phiên bản v{mr.version} · {mr.encounterDate}
                  </p>
                  <h3 className="text-sm font-semibold text-[#0F2233] mt-1">{mr.diagnosisText}</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-xs font-medium ${mr.signed ? 'text-[#117A54]' : 'text-[#A65C08]'}`}>
                    {mr.signed ? `Đã ký${mr.signedBy ? ` (${mr.signedBy})` : ''} · Khóa ghi đè` : 'Bản nháp'}
                  </span>
                  {!mr.signed && (
                    <Button size="sm" onClick={() => signMedicalRecord(mr.id)}>
                      <Lock className="w-3.5 h-3.5" /> Ký khóa bệnh án
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => setAmendRecordId(mr.id)}>Thêm phụ lục</Button>
                </div>
              </div>
              <p className="text-xs text-[#3E5163] mt-3 leading-relaxed">{mr.clinicalNotes}</p>
              <p className="text-xs text-[#0B4F54] mt-2">Chỉ định / dặn dò: {mr.prescriptionSummary}</p>
              {mr.amendments.length > 0 && (
                <div className="mt-4 pt-3 border-t border-[#EFF7F6] space-y-2">
                  <p className="text-xs font-semibold text-[#5D6F80]">Lịch sử phụ lục bất biến (Audit trail):</p>
                  {mr.amendments.map((am) => (
                    <div key={am.id} className="p-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded text-xs">
                      <p className="font-medium text-[#0F2233]">{am.reason}</p>
                      <p className="text-[#3E5163] mt-0.5">{am.note}</p>
                      <p className="text-[11px] text-[#5D6F80] mt-1">{am.amendedBy} · {am.amendedAt.slice(0, 16).replace('T', ' ')}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Public Privacy-Safe Queue Board */}
      <Modal open={queueBoardOpen} onClose={() => setQueueBoardOpen(false)} title="Màn hình hàng chờ công khai (Ẩn thông tin định danh)">
        <div className="space-y-3 text-xs">
          <p className="text-[#5D6F80]">Chỉ hiển thị mã số, chữ cái đầu tên, ghế/phòng và trạng thái — không lộ họ tên đầy đủ, SĐT hoặc chẩn đoán.</p>
          <div className="divide-y divide-[#EFF7F6] border border-[#D6E2E4] rounded max-h-[360px] overflow-y-auto">
            {todayApts.filter((a) => ['checked_in', 'waiting', 'in_consultation', 'in_chair'].includes(a.status)).map((a, idx) => {
              const pt = patients.find((p) => p.id === a.patientId);
              const initials = (pt?.fullName || 'B N').split(' ').map((w) => w[0]?.toUpperCase() || '').join('.');
              return (
                <div key={a.id} className="p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-[#0B4F54]">#{String(idx + 1).padStart(2, '0')}</span>
                    <span className="font-mono text-[#0F2233]">{initials}</span>
                  </div>
                  <span className="text-[#5D6F80] font-mono">{a.startTime}</span>
                  <span className="font-medium text-[#117A54]">{STATUS_VI[a.status]}</span>
                </div>
              );
            })}
            {todayApts.filter((a) => ['checked_in', 'waiting', 'in_consultation', 'in_chair'].includes(a.status)).length === 0 && (
              <p className="p-6 text-center text-[#5D6F80]">Hiện chưa có lượt chờ đang hoạt động.</p>
            )}
          </div>
        </div>
      </Modal>

      {/* QR Check-in Modal */}
      <Modal open={qrOpen} onClose={() => setQrOpen(false)} title="Mô phỏng Check-in bằng mã QR / Mã bệnh nhân">
        <div className="space-y-3 text-xs">
          <p className="text-[#5D6F80]">Nhập mã bệnh nhân (vd: BN-260001), mã lịch hẹn hoặc 4 số cuối điện thoại để check-in nhanh tại quầy lễ tân.</p>
          <input
            value={qrCodeInput}
            onChange={(e) => setQrCodeInput(e.target.value)}
            placeholder="BN-260001 hoặc apt-..."
            className="w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm font-mono"
          />
          <Button className="w-full" onClick={handleQrCheckIn}>Xác nhận check-in</Button>
        </div>
      </Modal>

      {/* Reschedule Modal */}
      <Modal open={!!rescheduleId} onClose={() => setRescheduleId(null)} title="Dời lịch hẹn (Kiểm tra trùng ghế & bác sĩ)">
        <div className="space-y-3 text-xs">
          {rescheduleError && <p className="text-[#B42318] font-medium">{rescheduleError}</p>}
          <label className="block">
            Ngày mới
            <input type="date" value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm" />
          </label>
          <label className="block">
            Khung giờ mới
            <select value={rescheduleSlot} onChange={(e) => setRescheduleSlot(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-sm">
              {AUTHORITATIVE_SLOTS.map((sl) => <option key={sl} value={sl}>{sl}</option>)}
            </select>
          </label>
          <Button
            className="w-full"
            onClick={() => {
              if (!rescheduleId) return;
              const res = rescheduleAppointment(rescheduleId, rescheduleDate, rescheduleSlot);
              if (!res.ok) {
                setRescheduleError(res.error || 'Khung giờ bị trùng lịch.');
                return;
              }
              setRescheduleId(null);
            }}
          >
            Lưu lịch hẹn mới
          </Button>
        </div>
      </Modal>

      {/* Register Patient Modal */}
      <Modal open={regOpen} onClose={() => setRegOpen(false)} title="Tiếp nhận bệnh nhân mới (Dữ liệu mẫu)">
        <form onSubmit={handleRegister} className="space-y-4">
          {regError && <p className="text-xs text-[#B42318]">{regError}</p>}
          <label className="block text-xs text-[#3E5163]">
            Họ tên bệnh nhân
            <input value={ptName} onChange={(e) => setPtName(e.target.value)} className="mt-1 w-full h-9 px-3 text-sm border border-[#D6E2E4] rounded-md" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs text-[#3E5163]">
              Điện thoại
              <input value={ptPhone} onChange={(e) => setPtPhone(e.target.value)} className="mt-1 w-full h-9 px-3 text-sm border border-[#D6E2E4] rounded-md" />
            </label>
            <label className="block text-xs text-[#3E5163]">
              Ngày sinh
              <input type="date" value={ptDob} onChange={(e) => setPtDob(e.target.value)} className="mt-1 w-full h-9 px-3 text-sm border border-[#D6E2E4] rounded-md" />
            </label>
          </div>
          <label className="block text-xs text-[#3E5163]">
            Cảnh báo dị ứng (nếu có)
            <input value={ptAllergy} onChange={(e) => setPtAllergy(e.target.value)} placeholder="VD: Penicillin, Latex..." className="mt-1 w-full h-9 px-3 text-sm border border-[#D6E2E4] rounded-md" />
          </label>
          <Button type="submit" className="w-full">Tạo hồ sơ bệnh nhân</Button>
        </form>
      </Modal>

      {/* Create EHR Draft Modal */}
      <Modal open={ehrOpen} onClose={() => setEhrOpen(false)} title="Tạo bản nháp bệnh án điện tử (EHR)">
        <form onSubmit={handleCreateEhr} className="space-y-3 text-xs">
          <label className="block">
            Bệnh nhân
            <select value={ehrPatientId} onChange={(e) => setEhrPatientId(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-sm">
              {patients.slice(0, 20).map((p) => <option key={p.id} value={p.id}>{p.code} — {p.fullName}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <label className="block">
              Mã ICD (mẫu)
              <input value={ehrDiagCode} onChange={(e) => setEhrDiagCode(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-sm font-mono" />
            </label>
            <label className="col-span-2 block">
              Chẩn đoán
              <input value={ehrDiagText} onChange={(e) => setEhrDiagText(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-sm" />
            </label>
          </div>
          <label className="block">
            Lý do khám
            <input value={ehrComplaint} onChange={(e) => setEhrComplaint(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-sm" />
          </label>
          <label className="block">
            Ghi chú lâm sàng
            <textarea value={ehrNotes} onChange={(e) => setEhrNotes(e.target.value)} rows={3} placeholder="Nhập diễn tiến thăm khám..." className="mt-1 w-full p-2.5 border border-[#D6E2E4] rounded text-sm" />
          </label>
          <label className="block">
            Chỉ định / Dặn dò
            <input value={ehrRx} onChange={(e) => setEhrRx(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded text-sm" />
          </label>
          <Button type="submit" className="w-full" disabled={!ehrNotes.trim()}>Lưu bản nháp EHR</Button>
        </form>
      </Modal>

      {/* Amend Signed EHR Modal */}
      <Modal open={!!amendRecordId} onClose={() => setAmendRecordId(null)} title="Bổ sung phụ lục bệnh án (Không ghi đè bản gốc)">
        <div className="space-y-4">
          <label className="block text-xs text-[#3E5163]">
            Lý do bổ sung
            <input value={amendReason} onChange={(e) => setAmendReason(e.target.value)} className="mt-1 w-full h-9 px-3 text-sm border border-[#D6E2E4] rounded-md" />
          </label>
          <label className="block text-xs text-[#3E5163]">
            Nội dung phụ lục lâm sàng
            <textarea value={amendNote} onChange={(e) => setAmendNote(e.target.value)} rows={3} className="mt-1 w-full p-3 text-sm border border-[#D6E2E4] rounded-md" />
          </label>
          <Button
            className="w-full"
            disabled={!amendReason.trim() || !amendNote.trim()}
            onClick={() => {
              if (amendRecordId) amendMedicalRecord(amendRecordId, amendReason.trim(), amendNote.trim());
              setAmendRecordId(null);
              setAmendReason('');
              setAmendNote('');
            }}
          >
            Lưu phụ lục phiên bản mới
          </Button>
        </div>
      </Modal>
    </div>
  );
};

