import React, { useState } from 'react';
import { ShieldCheck, FileDown, CheckCircle2, Users } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, SectionHeading } from '../../components/ui/Primitives';

export const PatientAccountPage: React.FC = () => {
  const {
    patients,
    appointments,
    treatmentPlans,
    approveTreatmentPlan,
    toothObservations,
    medicalRecords,
    invoices,
    createInvoicePayment,
    dataset,
    locale,
    patientMarketingConsent,
    setPatientMarketingConsent,
    dataExportRequestedAt,
    requestDataExport,
    navigate,
  } = useDenhub();

  const [tab, setTab] = useState<'overview' | 'records' | 'plans' | 'billing' | 'family' | 'privacy'>('overview');

  const patient = patients[0];
  const myApts = appointments.filter((a) => a.patientId === patient.id).slice(0, 8);
  const myPlans = treatmentPlans.filter((tp) => tp.patientId === patient.id).slice(0, 4);
  const myObs = toothObservations.filter((to) => to.patientId === patient.id);
  const myRecords = medicalRecords.filter((mr) => mr.patientId === patient.id);
  const myInvoices = invoices.filter((inv) => inv.patientId === patient.id).slice(0, 6);
  const myImages = dataset.medicalImages.filter((im) => im.patientId === patient.id);

  const tabs: { id: typeof tab; label: string }[] = [
    { id: 'overview', label: 'Tổng quan' },
    { id: 'records', label: 'Bệnh án & Sơ đồ răng' },
    { id: 'plans', label: 'Kế hoạch & Đồng thuận' },
    { id: 'billing', label: 'Thanh toán & Điểm' },
    { id: 'family', label: 'Gia đình' },
    { id: 'privacy', label: 'Quyền riêng tư' },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title={`Patient 360 — ${patient.fullName}`}
        subtitle={`Mã hồ sơ ${patient.code} · Hạng ${patient.membershipTier.toUpperCase()} · Chỉ hiển thị dữ liệu của bệnh nhân được ủy quyền.`}
        action={
          <Button size="sm" onClick={() => navigate('/booking')}>Đặt lịch tái khám</Button>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#D6E2E4] pb-3 mb-6">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              tab === tb.id ? 'bg-[#0B4F54] text-white' : 'bg-white border border-[#D6E2E4] text-[#3E5163] hover:bg-[#EFF7F6]'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
                <p className="text-xs text-[#5D6F80]">Lịch hẹn</p>
                <p className="text-xl font-semibold tabular-nums mt-1">{myApts.length}</p>
              </div>
              <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
                <p className="text-xs text-[#5D6F80]">Điểm thành viên</p>
                <p className="text-xl font-semibold tabular-nums mt-1">{patient.rewardPoints}</p>
              </div>
              <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
                <p className="text-xs text-[#5D6F80]">Dị ứng ghi nhận</p>
                <p className="text-sm font-semibold text-[#B42318] mt-1">{patient.allergies.join(', ') || 'Chưa ghi nhận'}</p>
              </div>
              <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
                <p className="text-xs text-[#5D6F80]">Công nợ mẫu</p>
                <p className="text-base font-mono font-semibold tabular-nums mt-1">{formatVnd(patient.outstandingBalanceVnd, locale)}</p>
              </div>
            </div>

            <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
              <h3 className="text-sm font-semibold text-[#0F2233] mb-3">Lịch hẹn sắp tới & gần đây</h3>
              <div className="divide-y divide-[#EFF7F6] text-xs">
                {myApts.map((a) => {
                  const srv = dataset.services.find((s) => s.id === a.serviceId);
                  const br = dataset.branches.find((b) => b.id === a.branchId);
                  return (
                    <div key={a.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-medium text-[#0F2233]">{srv?.nameVi}</p>
                        <p className="text-[#5D6F80]">{br?.name}</p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p>{a.date} · {a.startTime}</p>
                        <p className="text-[#0B4F54] font-sans">{a.status}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
              <h3 className="text-sm font-semibold text-[#0F2233] mb-3">Thông tin cá nhân (Mẫu)</h3>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between"><dt className="text-[#5D6F80]">Ngày sinh:</dt><dd className="tabular-nums">{patient.dob}</dd></div>
                <div className="flex justify-between"><dt className="text-[#5D6F80]">Điện thoại:</dt><dd className="font-mono">{patient.phone}</dd></div>
                <div className="flex justify-between"><dt className="text-[#5D6F80]">Email:</dt><dd>{patient.email}</dd></div>
                <div className="flex justify-between"><dt className="text-[#5D6F80]">Tiền sử:</dt><dd className="text-right">{patient.medicalHistory.join(', ') || 'Bình thường'}</dd></div>
              </dl>
            </div>
            <div className="bg-[#EFF7F6] border border-[#D6E2E4] rounded-md p-5">
              <h3 className="text-sm font-semibold text-[#0F2233] mb-1">Nhắc nhở chăm sóc</h3>
              <p className="text-xs text-[#3E5163] leading-relaxed">
                Khuyến nghị tái khám định kỳ 6 tháng/lần để kiểm tra R16 và theo dõi mô nướu quanh Implant R36.
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'records' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#0F2233]">Ghi nhận sơ đồ răng FDI (Chỉ xem)</h3>
              <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/odontogram')}>Mở sơ đồ tương tác (Bác sĩ)</Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {myObs.map((o) => (
                <div key={o.id} className="p-3 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
                  <p className="font-mono font-semibold text-[#0B4F54]">Răng {o.toothNumber} · Mặt {o.surface} · {o.condition}</p>
                  <p className="text-[#3E5163] mt-1">{o.note}</p>
                  <p className="text-[#5D6F80] mt-1">{o.recordedAt} · v{o.chartVersion}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
            <h3 className="text-sm font-semibold text-[#0F2233] mb-3">Hồ sơ bệnh án điện tử & đơn thuốc</h3>
            <div className="space-y-4">
              {myRecords.map((mr) => (
                <div key={mr.id} className="border border-[#D6E2E4] rounded-md p-4 text-xs">
                  <div className="flex flex-wrap justify-between gap-2 mb-2">
                    <p className="font-semibold text-[#0F2233]">{mr.diagnosisCode} — {mr.diagnosisText}</p>
                    <p className="text-[#5D6F80]">{mr.encounterDate} · v{mr.version} · {mr.signed ? 'Đã ký bác sĩ' : 'Bản nháp'}</p>
                  </div>
                  <p className="text-[#3E5163]">{mr.clinicalNotes}</p>
                  <p className="text-[#0B4F54] mt-2">Đơn thuốc / dặn dò: {mr.prescriptionSummary}</p>
                  {mr.amendments.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-[#EFF7F6]">
                      <p className="font-medium text-[#5D6F80]">Lịch sử phụ lục (không ghi đè bản gốc):</p>
                      {mr.amendments.map((am) => (
                        <p key={am.id} className="text-[#3E5163] mt-1">· {am.reason}: {am.note} ({am.amendedBy})</p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
            <h3 className="text-sm font-semibold text-[#0F2233] mb-3">Hình ảnh y khoa (Không chia sẻ công khai)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {myImages.map((img) => (
                <div key={img.id} className="border border-[#D6E2E4] rounded-md p-3 text-xs">
                  <p className="font-medium text-[#0F2233]">{img.title}</p>
                  <p className="text-[#5D6F80] mt-0.5">{img.modality} · {img.capturedAt}</p>
                  <p className="text-[#5D6F80] mt-1">Ghi chú: {img.annotations.join('; ')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'plans' && (
        <div className="space-y-4">
          {myPlans.map((tp) => {
            const total = tp.items.reduce((s, it) => s + it.unitPriceVnd - it.discountVnd, 0);
            return (
              <div key={tp.id} className="bg-white border border-[#D6E2E4] rounded-md p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFF7F6]">
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F2233]">{tp.title} (Phiên bản v{tp.version})</h3>
                    <p className="text-xs text-[#5D6F80]">Báo giá dự toán tách biệt với hóa đơn chính thức · Đặt cọc dự kiến: {formatVnd(tp.depositRequiredVnd, locale)}</p>
                  </div>
                  {tp.consentSigned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#117A54]">
                      <CheckCircle2 className="w-4 h-4" /> Đã ký đồng thuận ({tp.consentSignedAt})
                    </span>
                  ) : (
                    <Button size="sm" onClick={() => approveTreatmentPlan(tp.id)}>Phê duyệt & ký đồng thuận</Button>
                  )}
                </div>
                <div className="mt-3 divide-y divide-[#EFF7F6] text-xs">
                  {tp.items.map((it) => (
                    <div key={it.id} className="py-2 flex justify-between">
                      <span>Giai đoạn {it.stage} · {it.toothNumber ? `Răng ${it.toothNumber} · ` : ''}{it.title}</span>
                      <span className="font-mono tabular-nums">{formatVnd(it.unitPriceVnd - it.discountVnd, locale)}</span>
                    </div>
                  ))}
                  <div className="pt-2 flex justify-between font-semibold">
                    <span>Tổng dự toán</span>
                    <span className="font-mono text-[#0B4F54] tabular-nums">{formatVnd(total, locale)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'billing' && (
        <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
          <table className="w-full text-xs min-w-[600px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-3 px-4">Mã hóa đơn</th>
                <th className="py-3 px-4">Ngày</th>
                <th className="py-3 px-4 text-right">Tổng tiền</th>
                <th className="py-3 px-4 text-right">Đã trả</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {myInvoices.map((inv) => {
                const remain = inv.totalVnd - inv.paidVnd;
                return (
                  <tr key={inv.id}>
                    <td className="py-3 px-4 font-mono font-medium">{inv.code}</td>
                    <td className="py-3 px-4 tabular-nums">{inv.issueDate}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{formatVnd(inv.totalVnd, locale)}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{formatVnd(inv.paidVnd, locale)}</td>
                    <td className="py-3 px-4">{inv.status}</td>
                    <td className="py-3 px-4 text-right">
                      {remain > 0 && inv.status !== 'refunded' ? (
                        <Button size="sm" variant="secondary" onClick={() => createInvoicePayment(inv.id, remain, 'payos_sim')}>
                          Trả phần còn lại (mô phỏng)
                        </Button>
                      ) : (
                        <span className="text-[#117A54]">Hoàn tất</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'family' && (
        <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-[#0B4F54]" />
            <h3 className="text-sm font-semibold text-[#0F2233]">Hồ sơ thành viên gia đình được ủy quyền</h3>
          </div>
          <div className="divide-y divide-[#EFF7F6] text-sm">
            {patient.relationships.map((rel) => (
              <div key={rel.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-[#0F2233]">{rel.relatedName}</p>
                  <p className="text-xs text-[#5D6F80]">Quan hệ: {rel.relation} · Ủy quyền từ {rel.grantedAt}</p>
                </div>
                <span className="text-xs font-medium text-[#117A54]">Đã xác nhận truy cập</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'privacy' && (
        <div className="bg-white border border-[#D6E2E4] rounded-md p-6 space-y-5 max-w-2xl">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0B4F54] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#0F2233]">Kiểm soát quyền riêng tư & đồng thuận dữ liệu</h3>
              <p className="text-xs text-[#5D6F80] mt-1">
                Không người dùng hay nhân sự không có quyền lâm sàng nào được truy cập hồ sơ bệnh án của bạn.
              </p>
            </div>
          </div>
          <label className="flex items-center justify-between gap-4 p-3.5 border border-[#D6E2E4] rounded-md text-xs cursor-pointer">
            <span>Đồng ý nhận thông báo nhắc lịch và kiến thức chăm sóc răng miệng (có thể hủy bất cứ lúc nào).</span>
            <input type="checkbox" checked={patientMarketingConsent} onChange={(e) => setPatientMarketingConsent(e.target.checked)} />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 border border-[#D6E2E4] rounded-md">
            <div className="text-xs">
              <p className="font-medium text-[#0F2233]">Yêu cầu xuất bản sao dữ liệu cá nhân</p>
              <p className="text-[#5D6F80] mt-0.5">
                {dataExportRequestedAt ? `Đã tiếp nhận lúc ${dataExportRequestedAt} (mô phỏng)` : 'Gửi yêu cầu trích xuất hồ sơ răng miệng cá nhân.'}
              </p>
            </div>
            <Button size="sm" variant="secondary" onClick={requestDataExport}>
              <FileDown className="w-3.5 h-3.5" /> Yêu cầu xuất dữ liệu
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
