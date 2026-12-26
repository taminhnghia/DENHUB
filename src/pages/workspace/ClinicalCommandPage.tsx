import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calendar, FileCheck, Lock, Plus, Save, ShieldCheck, Stethoscope } from 'lucide-react';
import { useDenhub } from '../../services/store';
import type { ToothCondition } from '../../types/denhub';
import { Button, Modal, SafeImage, SectionHeading } from '../../components/ui/Primitives';

const QUICK_TEETH = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28, 48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

export const ClinicalCommandPage: React.FC = () => {
  const {
    patients,
    appointments,
    toothObservations,
    saveToothObservation,
    medicalRecords,
    createMedicalRecord,
    signMedicalRecord,
    amendMedicalRecord,
    treatmentPlans,
    dataset,
    activeAccount,
    navigate,
    pushToast,
  } = useDenhub();

  const [patientId, setPatientId] = useState(patients[0]?.id || 'pt-01');
  const [selectedTooth, setSelectedTooth] = useState<number>(16);
  const [condition, setCondition] = useState<ToothCondition>('caries');
  const [draftNote, setDraftNote] = useState('');
  const [diagCode, setDiagCode] = useState('K02.1');
  const [diagText, setDiagText] = useState('Sâu ngà răng — đang theo dõi lâm sàng');
  const [amendOpen, setAmendOpen] = useState(false);
  const [amendReason, setAmendReason] = useState('');
  const [amendNote, setAmendNote] = useState('');

  const patient = useMemo(() => patients.find((p) => p.id === patientId) || patients[0], [patients, patientId]);
  const ptVisits = useMemo(() => appointments.filter((a) => a.patientId === patient.id).slice(0, 5), [appointments, patient.id]);
  const ptObs = useMemo(() => toothObservations.filter((o) => o.patientId === patient.id), [toothObservations, patient.id]);
  const ptRecords = useMemo(() => medicalRecords.filter((m) => m.patientId === patient.id), [medicalRecords, patient.id]);
  const ptPlans = useMemo(() => treatmentPlans.filter((t) => t.patientId === patient.id).slice(0, 2), [treatmentPlans, patient.id]);
  const latestRecord = ptRecords[0];

  const handleSaveDraft = () => {
    if (!draftNote.trim()) {
      pushToast('Vui lòng nhập ghi chú lâm sàng trước khi lưu nháp.', 'warn');
      return;
    }
    createMedicalRecord({
      organizationId: patient.organizationId,
      patientId: patient.id,
      practitionerId: dataset.practitioners[0]?.id || 'dr-01',
      encounterDate: '2026-12-26',
      diagnosisCode: diagCode.trim() || 'K00.0',
      diagnosisText: diagText.trim() || 'Khám tổng quát',
      chiefComplaint: `Theo dõi răng ${selectedTooth}`,
      clinicalNotes: draftNote.trim(),
      prescriptionSummary: 'Hẹn tái khám theo phác đồ bác sĩ',
    });
    setDraftNote('');
  };

  const handleQuickToothSave = () => {
    saveToothObservation({
      patientId: patient.id,
      toothNumber: selectedTooth,
      surface: 'O',
      condition,
      recordKind: 'observation',
      note: draftNote.trim() || `Ghi nhận nhanh R${selectedTooth} (${condition})`,
      recordedBy: activeAccount.name,
    });
  };

  return (
    <div className="space-y-4">
      <SectionHeading
        title="Trung tâm chỉ huy lâm sàng (Clinical Command Center)"
        subtitle="Giao diện 3 khung tối ưu cho bác sĩ điều trị: định danh & cảnh báo, sơ đồ răng FDI, hình ảnh và thanh hành động bệnh án."
        action={
          <select value={patientId} onChange={(e) => setPatientId(e.target.value)} className="h-9 px-2.5 text-xs bg-white border border-[#D6E2E4] rounded-md">
            {patients.slice(0, 15).map((p) => (
              <option key={p.id} value={p.id}>{p.code} — {p.fullName}</option>
            ))}
          </select>
        }
      />

      {/* 3-Panel Cockpit */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: Patient Identity, Alerts, History, Visits */}
        <section className="xl:col-span-3 bg-white border border-[#D6E2E4] rounded-md p-4 space-y-4 text-xs">
          <div className="border-b border-[#EFF7F6] pb-3">
            <p className="font-mono text-[11px] text-[#0B4F54]">{patient.code}</p>
            <h3 className="text-sm font-bold text-[#0F2233] mt-0.5">{patient.fullName}</h3>
            <p className="text-[#5D6F80] mt-0.5">Sinh: {patient.dob} · {patient.gender === 'M' ? 'Nam' : 'Nữ'} · {patient.city}</p>
          </div>

          <div className="p-3 bg-[#FEF3F2] border border-[#FECDCA] rounded space-y-1">
            <p className="font-semibold text-[#B42318] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> Cảnh báo dị ứng
            </p>
            <p className="text-[#7A271A]">{patient.allergies.length > 0 ? patient.allergies.join(', ') : 'Chưa ghi nhận dị ứng thuốc'}</p>
          </div>

          <div>
            <p className="font-semibold text-[#0F2233] mb-1">Tiền sử bệnh lý</p>
            <p className="text-[#3E5163]">{patient.medicalHistory.length > 0 ? patient.medicalHistory.join(', ') : 'Bình thường'}</p>
          </div>

          <div>
            <p className="font-semibold text-[#0F2233] mb-2">Lượt khám gần đây</p>
            <div className="space-y-1.5">
              {ptVisits.map((v) => (
                <div key={v.id} className="p-2 bg-[#F7FAFA] border border-[#EFF7F6] rounded flex justify-between gap-2">
                  <span className="font-mono text-[#0B4F54]">{v.date}</span>
                  <span className="text-[#5D6F80] truncate">{v.status}</span>
                </div>
              ))}
              {ptVisits.length === 0 && <p className="text-[#5D6F80]">Chưa có lượt khám mẫu.</p>}
            </div>
          </div>
        </section>

        {/* CENTER PANEL: Compact FDI Odontogram + Findings + Documentation */}
        <section className="xl:col-span-6 bg-white border border-[#D6E2E4] rounded-md p-4 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFF7F6] pb-3">
            <h3 className="text-sm font-semibold text-[#0F2233] flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4 text-[#0B4F54]" /> Chọn răng FDI & Ghi nhận nhanh
            </h3>
            <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/odontogram')}>Mở biểu đồ đầy đủ / Perio</Button>
          </div>

          <div className="grid grid-cols-8 sm:grid-cols-16 gap-1">
            {QUICK_TEETH.map((t) => {
              const obs = ptObs.find((o) => o.toothNumber === t);
              const sel = selectedTooth === t;
              return (
                <button
                  key={t}
                  onClick={() => setSelectedTooth(t)}
                  className={`h-11 rounded border font-mono text-[10px] font-semibold flex flex-col items-center justify-center cursor-pointer ${
                    sel ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : obs ? 'bg-[#FEF0C7] text-[#92400E] border-[#F59E0B]' : 'bg-[#F7FAFA] text-[#0F2233] border-[#D6E2E4] hover:border-[#0B4F54]'
                  }`}
                >
                  {t}
                  {obs && <span className="text-[8px] font-sans uppercase">{obs.condition.slice(0, 1)}</span>}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
            <select value={condition} onChange={(e) => setCondition(e.target.value as ToothCondition)} className="h-9 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
              <option value="caries">Sâu răng</option>
              <option value="filling">Trám răng</option>
              <option value="crown">Mão sứ</option>
              <option value="implant">Implant</option>
              <option value="root_canal">Điều trị tủy</option>
              <option value="planned">Kế hoạch</option>
              <option value="completed">Hoàn tất</option>
            </select>
            <input value={diagCode} onChange={(e) => setDiagCode(e.target.value)} placeholder="Mã ICD mẫu" className="h-9 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded font-mono" />
            <Button size="sm" variant="secondary" onClick={handleQuickToothSave}><Plus className="w-3.5 h-3.5" /> Ghi nhận R{selectedTooth}</Button>
          </div>

          <label className="block">
            <span className="text-[#5D6F80] font-medium">Chẩn đoán lâm sàng</span>
            <input value={diagText} onChange={(e) => setDiagText(e.target.value)} className="mt-1 w-full h-9 px-3 bg-[#F7FAFA] border border-[#D6E2E4] rounded text-sm" />
          </label>

          <label className="block">
            <span className="text-[#5D6F80] font-medium">Ghi chú diễn tiến / Thủ thuật (Bản nháp)</span>
            <textarea value={draftNote} onChange={(e) => setDraftNote(e.target.value)} rows={4} placeholder="Mô tả triệu chứng, thủ thuật thực hiện, vật tư và hướng dẫn sau điều trị..." className="mt-1 w-full p-3 bg-[#F7FAFA] border border-[#D6E2E4] rounded text-sm" />
          </label>
        </section>

        {/* RIGHT PANEL: Images, Consent Status, Treatment Plans */}
        <section className="xl:col-span-3 bg-white border border-[#D6E2E4] rounded-md p-4 space-y-4 text-xs">
          <div>
            <p className="font-semibold text-[#0F2233] mb-2">Hình ảnh minh họa (Phi chẩn đoán)</p>
            <div className="grid grid-cols-2 gap-2">
              {dataset.medicalImages.slice(0, 2).map((img) => (
                <button key={img.id} onClick={() => navigate('/workspace/imaging')} className="border border-[#D6E2E4] rounded overflow-hidden text-left cursor-pointer hover:border-[#0B4F54]">
                  <SafeImage src={img.imageRef} alt={img.title} className="w-full aspect-square object-cover" />
                  <p className="p-1.5 text-[10px] truncate">{img.title}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-[#EFF7F6] border border-[#D6E2E4] rounded space-y-1.5">
            <p className="font-semibold text-[#0B4F54] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Trạng thái đồng thuận
            </p>
            <p className="text-[#3E5163]">Điều trị: {ptPlans.some((p) => p.consentSigned) ? 'Đã ký duyệt' : 'Chưa ký'}</p>
            <p className="text-[#3E5163]">Ảnh công khai: {patient.photoPublicConsent ? 'Đã cho phép' : 'Khóa riêng tư'}</p>
          </div>

          <div>
            <p className="font-semibold text-[#0F2233] mb-1.5">Bệnh án gần nhất</p>
            {latestRecord ? (
              <div className="p-2.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded space-y-1">
                <p className="font-mono text-[11px] text-[#0B4F54]">{latestRecord.diagnosisCode} · v{latestRecord.version}</p>
                <p className="font-medium text-[#0F2233]">{latestRecord.diagnosisText}</p>
                <p className={`text-[11px] font-medium ${latestRecord.signed ? 'text-[#117A54]' : 'text-[#A65C08]'}`}>
                  {latestRecord.signed ? 'Đã ký khóa' : 'Bản nháp'}
                </p>
              </div>
            ) : (
              <p className="text-[#5D6F80]">Chưa có bệnh án.</p>
            )}
          </div>
        </section>
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="sticky bottom-14 md:bottom-0 z-20 bg-white border border-[#D6E2E4] rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#5D6F80]">
          Phiên làm việc lâm sàng: <strong className="text-[#0F2233]">{activeAccount.name}</strong> · Hồ sơ đã ký không thể ghi đè.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={handleSaveDraft}>
            <Save className="w-3.5 h-3.5" /> Lưu nháp EHR
          </Button>
          {latestRecord && !latestRecord.signed && (
            <Button size="sm" onClick={() => signMedicalRecord(latestRecord.id)}>
              <Lock className="w-3.5 h-3.5" /> Ký khóa hồ sơ
            </Button>
          )}
          {latestRecord && (
            <Button size="sm" variant="secondary" onClick={() => setAmendOpen(true)}>
              <FileCheck className="w-3.5 h-3.5" /> Tạo phụ lục
            </Button>
          )}
          <Button size="sm" variant="secondary" onClick={() => navigate(`/booking?branchId=${patient.branchId}`)}>
            <Calendar className="w-3.5 h-3.5" /> Hẹn tái khám
          </Button>
        </div>
      </div>

      <Modal open={amendOpen} onClose={() => setAmendOpen(false)} title="Tạo phụ lục bệnh án (Không ghi đè bản gốc)">
        <div className="space-y-3 text-xs">
          <label className="block">Lý do phụ lục<input value={amendReason} onChange={(e) => setAmendReason(e.target.value)} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded text-sm" /></label>
          <label className="block">Nội dung bổ sung<textarea value={amendNote} onChange={(e) => setAmendNote(e.target.value)} rows={3} className="mt-1 w-full p-2.5 border border-[#D6E2E4] rounded text-sm" /></label>
          <Button
            className="w-full"
            disabled={!amendReason.trim() || !amendNote.trim() || !latestRecord}
            onClick={() => {
              if (latestRecord) amendMedicalRecord(latestRecord.id, amendReason.trim(), amendNote.trim());
              setAmendOpen(false);
              setAmendReason('');
              setAmendNote('');
            }}
          >
            Lưu phụ lục
          </Button>
        </div>
      </Modal>
    </div>
  );
};
