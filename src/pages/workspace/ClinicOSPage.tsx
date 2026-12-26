import React, { useMemo, useState } from 'react';
import { z } from 'zod';
import { UserPlus, Calendar, FileText } from 'lucide-react';
import { useDenhub } from '../../services/store';
import type { AppointmentStatus } from '../../types/denhub';
import { Button, Modal, SectionHeading, StatCell } from '../../components/ui/Primitives';

const ptSchema = z.object({
  fullName: z.string().min(2, 'Nhập họ tên bệnh nhân'),
  phone: z.string().min(8, 'Số điện thoại chưa hợp lệ'),
  dob: z.string().min(8, 'Chọn ngày sinh'),
});

const STATUS_VI: Record<AppointmentStatus, string> = {
  scheduled: 'Đã đặt',
  confirmed: 'Đã xác nhận',
  checked_in: 'Đã check-in',
  in_chair: 'Đang điều trị',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
  no_show: 'Vắng mặt',
};

export const ClinicOSPage: React.FC = () => {
  const {
    appointments,
    updateAppointmentStatus,
    patients,
    registerPatient,
    dataset,
    medicalRecords,
    amendMedicalRecord,
    navigate,
  } = useDenhub();

  const [tab, setTab] = useState<'queue' | 'chairs' | 'patients' | 'ehr'>('queue');
  const [statusFilter, setStatusFilter] = useState('');
  const [regOpen, setRegOpen] = useState(false);
  const [ptName, setPtName] = useState('');
  const [ptPhone, setPtPhone] = useState('');
  const [ptDob, setPtDob] = useState('1995-04-12');
  const [ptAllergy, setPtAllergy] = useState('');
  const [regError, setRegError] = useState('');

  const [amendRecordId, setAmendRecordId] = useState<string | null>(null);
  const [amendReason, setAmendReason] = useState('');
  const [amendNote, setAmendNote] = useState('');

  const todayApts = useMemo(
    () =>
      appointments
        .filter((a) => a.date === '2026-12-26' || a.id.startsWith('apt-new-'))
        .filter((a) => !statusFilter || a.status === statusFilter)
        .slice(0, 20),
    [appointments, statusFilter],
  );

  const mainChairs = useMemo(() => dataset.chairs.filter((c) => c.branchId === 'br-01'), [dataset.chairs]);
  const chairUtilPct = Math.round((mainChairs.filter((c) => c.status === 'occupied').length / Math.max(1, mainChairs.length)) * 100);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const res = ptSchema.safeParse({ fullName: ptName, phone: ptPhone, dob: ptDob });
    if (!res.success) {
      setRegError(res.error.issues[0].message);
      return;
    }
    registerPatient({
      organizationId: 'org-01',
      branchId: 'br-01',
      fullName: ptName.trim(),
      dob: ptDob,
      gender: 'F',
      phone: ptPhone.trim(),
      email: 'newpatient@demo.denhub.local',
      city: 'TP. Hồ Chí Minh',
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

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Điều hành phòng khám (Clinic OS)"
        subtitle="Quy trình khép kín từ tiếp nhận, hàng chờ ghế máy đến bệnh án điện tử có chữ ký & phụ lục bất biến."
        action={
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/odontogram')}>Mở sơ đồ răng FDI</Button>
            <Button size="sm" onClick={() => setRegOpen(true)}><UserPlus className="w-3.5 h-3.5" /> Tiếp nhận bệnh nhân</Button>
          </div>
        }
      />

      {/* Operational KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Lịch hẹn hôm nay (26/12)" value={todayApts.length} note="Tự động kiểm tra trùng ghế & BS" />
        <StatCell label="Đang trong ghế" value={todayApts.filter((a) => a.status === 'in_chair').length} note={`Công suất ghế: ${chairUtilPct}%`} />
        <StatCell label="Hồ sơ bệnh nhân mẫu" value={patients.length} note="Có phân tách tenant theo tổ chức" />
        <StatCell label="Bệnh án đã ký khóa" value={medicalRecords.filter((m) => m.signed).length} note="Không ghi đè bản gốc đã ký" />
      </div>

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#D6E2E4] pb-3">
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
        <div className="bg-white border border-[#D6E2E4] rounded-md">
          <div className="p-3.5 border-b border-[#D6E2E4] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#3E5163]">
              <Calendar className="w-4 h-4 text-[#0B4F54]" />
              <span>Lịch làm việc ngày 26/12/2026</span>
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 px-2 text-xs bg-[#F7FAFA] border border-[#D6E2E4] rounded">
              <option value="">Tất cả trạng thái</option>
              {(Object.keys(STATUS_VI) as AppointmentStatus[]).map((st) => (
                <option key={st} value={st}>{STATUS_VI[st]}</option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[780px]">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2.5 px-4">Giờ</th>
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
                  return (
                    <tr key={apt.id} className="hover:bg-[#F7FAFA]">
                      <td className="py-2.5 px-4 font-mono tabular-nums">{apt.startTime}</td>
                      <td className="py-2.5 px-4 font-medium text-[#0F2233]">
                        {pt?.fullName || apt.patientId}
                        <span className="block text-[11px] font-mono text-[#5D6F80]">{pt?.code}</span>
                      </td>
                      <td className="py-2.5 px-4 text-[#3E5163]">{srv?.nameVi}</td>
                      <td className="py-2.5 px-4 text-[#3E5163]">{dr?.name}</td>
                      <td className="py-2.5 px-4 font-medium text-[#0B4F54]">{STATUS_VI[apt.status]}</td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex gap-1.5">
                          {apt.status === 'confirmed' || apt.status === 'scheduled' ? (
                            <Button size="sm" variant="secondary" onClick={() => updateAppointmentStatus(apt.id, 'checked_in')}>Check-in</Button>
                          ) : null}
                          {apt.status === 'checked_in' ? (
                            <Button size="sm" onClick={() => updateAppointmentStatus(apt.id, 'in_chair')}>Vào ghế</Button>
                          ) : null}
                          {apt.status === 'in_chair' ? (
                            <Button size="sm" onClick={() => updateAppointmentStatus(apt.id, 'completed')}>Hoàn tất</Button>
                          ) : null}
                          {apt.status === 'completed' ? (
                            <Button size="sm" variant="ghost" onClick={() => navigate('/workspace/finance')}>Thu phí</Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
              {patients.slice(0, 15).map((pt) => (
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
          {medicalRecords.map((mr) => (
            <div key={mr.id} className="bg-white border border-[#D6E2E4] rounded-md p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#EFF7F6]">
                <div>
                  <p className="text-xs font-mono text-[#5D6F80] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> {mr.diagnosisCode} · Phiên bản v{mr.version} · {mr.encounterDate}
                  </p>
                  <h3 className="text-sm font-semibold text-[#0F2233] mt-1">{mr.diagnosisText}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium ${mr.signed ? 'text-[#117A54]' : 'text-[#A65C08]'}`}>
                    {mr.signed ? 'Đã ký bác sĩ (Khóa ghi đè)' : 'Bản nháp'}
                  </span>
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
