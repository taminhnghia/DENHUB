import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Download, RotateCcw } from 'lucide-react';
import { INTEGRATION_ADAPTERS, ROUTE_FEATURE_REGISTRY } from '../../services/adapters';
import { ROLE_DEFINITIONS, ROLE_LABELS } from '../../services/authz';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, downloadCsv, SectionHeading, StatCell } from '../../components/ui/Primitives';

export const BiDashboardPage: React.FC = () => {
  const { dataset, appointments, patients, invoices, locale } = useDenhub();
  const totalPaid = invoices.reduce((s, i) => s + i.paidVnd, 0);
  const completedApts = appointments.filter((a) => a.status === 'completed').length;
  const noShowApts = appointments.filter((a) => a.status === 'no_show').length;
  const subMrr = dataset.organizations.reduce((s, o) => s + o.monthlyFeeVnd, 0);

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Báo cáo điều hành (BI — Nền tảng / Chuỗi / Phòng khám)"
        subtitle="Toàn bộ chỉ số và biểu đồ đều tính trực tiếp từ bộ dữ liệu mẫu liên thông, kèm định nghĩa công thức rõ ràng."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Tổ chức hoạt động (Mẫu)" value={dataset.organizations.length} note={`${dataset.branches.length} chi nhánh toàn quốc`} />
        <StatCell label="Lượt khám hoàn tất" value={completedApts} note={`Tỷ lệ vắng mặt: ${Math.round((noShowApts / Math.max(1, appointments.length)) * 100)}%`} />
        <StatCell label="Doanh thu thu thực (Mẫu)" value={formatVnd(totalPaid, locale)} note={`${patients.length} hồ sơ bệnh nhân`} />
        <StatCell label="Doanh thu thuê bao dự kiến / tháng" value={formatVnd(subMrr, locale)} note="Chưa kích hoạt thu phí thật" />
      </div>

      <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
        <h3 className="text-sm font-semibold text-[#0F2233] mb-4">Lượt hẹn & bệnh nhân mới theo tháng</h3>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dataset.financialSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6EEF0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5D6F80' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5D6F80' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Line type="monotone" dataKey="appointmentsCount" name="Lịch hẹn" stroke="#0B4F54" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="newPatients" name="Bệnh nhân mới" stroke="#117A54" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <table className="w-full text-xs min-w-[680px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-3 px-4">Tổ chức nha khoa (Mẫu)</th>
              <th className="py-3 px-4">Loại hình</th>
              <th className="py-3 px-4">Gói thuê bao</th>
              <th className="py-3 px-4 text-right">Phí dự kiến / tháng</th>
              <th className="py-3 px-4">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {dataset.organizations.map((org) => (
              <tr key={org.id}>
                <td className="py-2.5 px-4 font-medium text-[#0F2233]">{org.name}</td>
                <td className="py-2.5 px-4">{org.type}</td>
                <td className="py-2.5 px-4">{org.subscriptionTier}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums">{formatVnd(org.monthlyFeeVnd, locale)}</td>
                <td className="py-2.5 px-4 text-[#117A54]">{org.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const MasterDataPage: React.FC = () => {
  const { dataset } = useDenhub();
  const [cat, setCat] = useState<'services' | 'organizations' | 'roles'>('services');

  const exportCurrent = () => {
    if (cat === 'services') {
      downloadCsv('master_services.csv', dataset.services.map((s) => ({ Code: s.code, NameVi: s.nameVi, Specialty: s.specialty, MinVND: s.priceMinVnd, MaxVND: s.priceMaxVnd })));
    } else if (cat === 'organizations') {
      downloadCsv('master_orgs.csv', dataset.organizations.map((o) => ({ ID: o.id, Name: o.name, Type: o.type, City: o.city, Tier: o.subscriptionTier })));
    } else {
      downloadCsv('master_roles.csv', ROLE_DEFINITIONS.map((r) => ({ Role: r.id, Group: r.workspaceGroup, Permissions: r.permissions.join(';') })));
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Danh mục dữ liệu dùng chung (Master Data)"
        subtitle="Quản trị tập trung dịch vụ, chuyên khoa, tổ chức, vai trò và quyền hạn với tính năng xuất CSV."
        action={<Button size="sm" variant="secondary" onClick={exportCurrent}><Download className="w-3.5 h-3.5" /> Xuất CSV</Button>}
      />

      <div className="flex gap-2">
        {([['services', 'Dịch vụ nha khoa'], ['organizations', 'Tổ chức & chuỗi'], ['roles', '25 Vai trò & Quyền']] as const).map(([id, lbl]) => (
          <button key={id} onClick={() => setCat(id)} className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${cat === id ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white text-[#3E5163] border-[#D6E2E4]'}`}>
            {lbl}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        {cat === 'services' && (
          <table className="w-full text-xs min-w-[600px]">
            <thead><tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]"><th className="py-2.5 px-4">Mã</th><th className="py-2.5 px-4">Tên dịch vụ</th><th className="py-2.5 px-4">Chuyên khoa</th><th className="py-2.5 px-4 text-right">Thời lượng</th></tr></thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {dataset.services.map((s) => <tr key={s.id}><td className="py-2.5 px-4 font-mono">{s.code}</td><td className="py-2.5 px-4 font-medium">{s.nameVi}</td><td className="py-2.5 px-4">{s.specialty}</td><td className="py-2.5 px-4 text-right tabular-nums">{s.durationMin} phút</td></tr>)}
            </tbody>
          </table>
        )}
        {cat === 'organizations' && (
          <table className="w-full text-xs min-w-[600px]">
            <thead><tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]"><th className="py-2.5 px-4">ID</th><th className="py-2.5 px-4">Tên tổ chức</th><th className="py-2.5 px-4">Thành phố</th><th className="py-2.5 px-4">Loại hình</th></tr></thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {dataset.organizations.map((o) => <tr key={o.id}><td className="py-2.5 px-4 font-mono">{o.id}</td><td className="py-2.5 px-4 font-medium">{o.name}</td><td className="py-2.5 px-4">{o.city}</td><td className="py-2.5 px-4">{o.type}</td></tr>)}
            </tbody>
          </table>
        )}
        {cat === 'roles' && (
          <table className="w-full text-xs min-w-[720px]">
            <thead><tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]"><th className="py-2.5 px-4">Mã vai trò</th><th className="py-2.5 px-4">Tên tiếng Việt</th><th className="py-2.5 px-4">Nhóm không gian</th><th className="py-2.5 px-4">Quyền hạn</th></tr></thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {ROLE_DEFINITIONS.map((r) => <tr key={r.id}><td className="py-2.5 px-4 font-mono">{r.id}</td><td className="py-2.5 px-4 font-medium">{ROLE_LABELS[r.id]?.vi}</td><td className="py-2.5 px-4">{r.workspaceGroup}</td><td className="py-2.5 px-4 font-mono text-[11px] text-[#3E5163]">{r.permissions.join(', ')}</td></tr>)}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export const AdminPlatformPage: React.FC = () => {
  const { auditLogs, featureFlags, toggleFeatureFlag, resetDemoData, envMode, setEnvMode, locale, reviews, moderateReview } = useDenhub();

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Quản trị nền tảng, bảo mật & bộ điều hợp tích hợp"
        subtitle="Minh bạch trạng thái kết nối dịch vụ bên ngoài, kiểm duyệt đánh giá công khai và sổ đăng ký tính năng theo từng route."
        action={
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setEnvMode(envMode === 'DEMO' ? 'PRODUCTION' : 'DEMO')}>
              {envMode === 'DEMO' ? 'Xem thử Bảo vệ Prod' : 'Quay lại DEMO'}
            </Button>
            <Button size="sm" variant="danger" onClick={resetDemoData}>
              <RotateCcw className="w-3.5 h-3.5" /> Đặt lại dữ liệu mẫu
            </Button>
          </div>
        }
      />

      {/* Integration Adapters */}
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#D6E2E4] text-sm font-semibold text-[#0F2233]">
          Bộ điều hợp dịch vụ bên ngoài (External Service Adapters)
        </div>
        <table className="w-full text-xs min-w-[760px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-2.5 px-4">Dịch vụ</th>
              <th className="py-2.5 px-4">Trạng thái trung thực</th>
              <th className="py-2.5 px-4">Biến môi trường (.env.example)</th>
              <th className="py-2.5 px-4">Mô tả</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {INTEGRATION_ADAPTERS.map((ad) => (
              <tr key={ad.id}>
                <td className="py-2.5 px-4 font-medium text-[#0F2233]">{ad.name}<span className="block text-[11px] font-normal text-[#5D6F80]">{ad.category}</span></td>
                <td className="py-2.5 px-4 font-medium">
                  <span className={ad.status === 'disabled_safety' ? 'text-[#B42318]' : ad.status === 'requires_config' ? 'text-[#A65C08]' : 'text-[#0B4F54]'}>
                    {ad.status === 'disabled_safety' ? 'Tắt để an toàn' : ad.status === 'requires_config' ? 'Cần cấu hình' : 'Mô phỏng Demo'}
                  </span>
                </td>
                <td className="py-2.5 px-4 font-mono text-[11px] text-[#3E5163]">{ad.envVars.join(', ')}</td>
                <td className="py-2.5 px-4 text-[#3E5163]">{locale === 'vi' ? ad.descriptionVi : ad.descriptionEn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Review Moderation */}
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#D6E2E4] text-sm font-semibold text-[#0F2233]">
          Kiểm duyệt đánh giá công khai ({reviews.length})
        </div>
        <table className="w-full text-xs min-w-[740px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-2.5 px-4">Đối tượng</th>
              <th className="py-2.5 px-4">Người gửi / Sao</th>
              <th className="py-2.5 px-4">Nội dung</th>
              <th className="py-2.5 px-4">Trạng thái</th>
              <th className="py-2.5 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {reviews.map((rv) => (
              <tr key={rv.id}>
                <td className="py-2.5 px-4 font-mono text-[#5D6F80]">{rv.targetType}: {rv.targetId}</td>
                <td className="py-2.5 px-4 font-medium">{rv.authorLabel} · {rv.rating}/5</td>
                <td className="py-2.5 px-4 text-[#3E5163] max-w-md">{rv.comment}</td>
                <td className="py-2.5 px-4 font-medium">
                  <span className={rv.status === 'approved' ? 'text-[#117A54]' : rv.status === 'pending' ? 'text-[#A65C08]' : 'text-[#B42318]'}>
                    {rv.status === 'approved' ? 'Đã duyệt' : rv.status === 'pending' ? 'Chờ duyệt' : 'Đang ẩn'}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right">
                  <div className="inline-flex gap-1.5">
                    {rv.status !== 'approved' && (
                      <Button size="sm" variant="secondary" onClick={() => moderateReview(rv.id, 'approved')}>Duyệt</Button>
                    )}
                    {rv.status !== 'hidden' && (
                      <Button size="sm" variant="ghost" onClick={() => moderateReview(rv.id, 'hidden')}>Ẩn</Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Feature Flags & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#D6E2E4] rounded-md p-5">
          <h3 className="text-sm font-semibold text-[#0F2233] mb-3">Cờ tính năng (Feature Flags)</h3>
          <div className="divide-y divide-[#EFF7F6] text-xs">
            {Object.entries(featureFlags).map(([flag, on]) => (
              <label key={flag} className="py-2.5 flex items-center justify-between gap-3 cursor-pointer">
                <span className="font-mono text-[#0F2233]">{flag}</span>
                <input type="checkbox" checked={on} onChange={() => toggleFeatureFlag(flag)} />
              </label>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#D6E2E4] rounded-md p-5">
          <h3 className="text-sm font-semibold text-[#0F2233] mb-3">Nhật ký kiểm toán (Audit Trail)</h3>
          <div className="divide-y divide-[#EFF7F6] max-h-[280px] overflow-y-auto text-xs">
            {auditLogs.map((au) => (
              <div key={au.id} className="py-2.5">
                <div className="flex justify-between gap-2">
                  <span className="font-mono font-semibold text-[#0B4F54]">{au.action}</span>
                  <span className="font-mono text-[#5D6F80]">{au.timestamp}</span>
                </div>
                <p className="text-[#0F2233] mt-0.5">{au.summary}</p>
                <p className="text-[11px] text-[#5D6F80]">{au.actor} ({au.role}) · Tenant: {au.tenantId}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Route / Feature Completeness Registry */}
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#D6E2E4] text-sm font-semibold text-[#0F2233]">
          Sổ đăng ký tính năng & route ({ROUTE_FEATURE_REGISTRY.length} phân hệ)
        </div>
        <table className="w-full text-xs min-w-[820px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-2.5 px-4">Phân hệ</th>
              <th className="py-2.5 px-4">Route</th>
              <th className="py-2.5 px-4">Quyền hạn</th>
              <th className="py-2.5 px-4">Nguồn dữ liệu</th>
              <th className="py-2.5 px-4">Phụ thuộc ngoài</th>
              <th className="py-2.5 px-4">Mức sẵn sàng</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {ROUTE_FEATURE_REGISTRY.map((entry) => (
              <tr key={entry.module}>
                <td className="py-2 px-4 font-medium text-[#0F2233]">{entry.module}</td>
                <td className="py-2 px-4 font-mono text-[#0B4F54]">{entry.route}</td>
                <td className="py-2 px-4 font-mono text-[11px] text-[#5D6F80]">{entry.permission}</td>
                <td className="py-2 px-4 text-[#3E5163]">{entry.dataSource}</td>
                <td className="py-2 px-4 text-[#3E5163]">{entry.externalDep}</td>
                <td className="py-2 px-4 font-medium">
                  <span className={entry.prodReadiness === 'ready_static' ? 'text-[#117A54]' : 'text-[#A65C08]'}>
                    {entry.prodReadiness === 'ready_static' ? 'Sẵn sàng tĩnh' : 'Cần Backend/RLS'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 9-Tier SaaS Subscription Plan Configuration */}
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#D6E2E4] flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-[#0F2233]">Cấu hình gói dịch vụ SaaS (9 bậc — chưa kích hoạt thu phí thật)</span>
          <span className="text-xs text-[#5D6F80]">Giá tham chiếu V3.0 · Không xử lý thanh toán thật trong bản demo</span>
        </div>
        <table className="w-full text-xs min-w-[760px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-2.5 px-4">Mã gói</th>
              <th className="py-2.5 px-4">Tên gói</th>
              <th className="py-2.5 px-4">Đối tượng</th>
              <th className="py-2.5 px-4 text-right">Giới hạn ghế / user</th>
              <th className="py-2.5 px-4 text-right">Phí dự kiến / tháng</th>
              <th className="py-2.5 px-4">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {[
              { code: 'FREE_PUBLIC', name: 'Consumer & Patient Free', target: 'Bệnh nhân / Gia đình', limit: '1 hồ sơ + gia đình', fee: '0 ₫', status: 'Mở miễn phí' },
              { code: 'SOLO_DOCTOR', name: 'Solo Doctor', target: 'Bác sĩ hành nghề độc lập', limit: '1 ghế / 2 nhân sự', fee: '490.000 ₫', status: 'Cấu hình' },
              { code: 'CLINIC_STARTER', name: 'Clinic Starter', target: 'Phòng khám nhỏ', limit: '3 ghế / 8 nhân sự', fee: '1.290.000 ₫', status: 'Cấu hình' },
              { code: 'CLINIC_GROWTH', name: 'Clinic Growth', target: 'Phòng khám tăng trưởng', limit: '8 ghế / 25 nhân sự', fee: '2.990.000 ₫', status: 'Cấu hình' },
              { code: 'CLINIC_PRO', name: 'Clinic Pro Clinical', target: 'Chuyên khoa Implant / Chỉnh nha', limit: '15 ghế / 50 nhân sự', fee: '5.490.000 ₫', status: 'Cấu hình' },
              { code: 'LAB_CONNECT', name: 'Labo Connect', target: 'Xưởng phục hình Dental Lab', limit: 'Không giới hạn đơn ẩn PII', fee: '1.990.000 ₫', status: 'Cấu hình' },
              { code: 'SUPPLIER_B2B', name: 'Supplier Marketplace', target: 'Nhà phân phối vật tư / thiết bị', limit: 'Gian hàng B2B + RFQ', fee: '2.490.000 ₫', status: 'Cấu hình' },
              { code: 'CHAIN_360', name: 'Dental Chain 360', target: 'Chuỗi đa chi nhánh', limit: '3–20 chi nhánh', fee: '12.900.000 ₫', status: 'Cấu hình' },
              { code: 'ENTERPRISE', name: 'Enterprise Hospital', target: 'Bệnh viện RHM / Tập đoàn', limit: 'Tùy chỉnh SLA & SSO', fee: 'Liên hệ', status: 'Cần Backend' },
            ].map((pl) => (
              <tr key={pl.code}>
                <td className="py-2 px-4 font-mono text-[#0B4F54]">{pl.code}</td>
                <td className="py-2 px-4 font-medium text-[#0F2233]">{pl.name}</td>
                <td className="py-2 px-4 text-[#3E5163]">{pl.target}</td>
                <td className="py-2 px-4 text-right text-[#3E5163]">{pl.limit}</td>
                <td className="py-2 px-4 text-right font-mono tabular-nums text-[#0F2233]">{pl.fee}</td>
                <td className="py-2 px-4 text-[#5D6F80]">{pl.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Production Readiness Gate */}
      <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#D6E2E4] flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-[#0F2233]">Cổng phê duyệt Go-Live (Production Readiness Gate)</span>
          <span className="text-xs text-[#A65C08] font-medium">Trạng thái: Sẵn sàng Demo — Chưa đủ điều kiện Production thật</span>
        </div>
        <table className="w-full text-xs min-w-[760px]">
          <thead>
            <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
              <th className="py-2.5 px-4">Hạng mục kiểm soát</th>
              <th className="py-2.5 px-4">Nhóm</th>
              <th className="py-2.5 px-4">Trạng thái trung thực</th>
              <th className="py-2.5 px-4">Bằng chứng / Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF7F6]">
            {[
              { item: 'Giao diện hợp nhất, hệ màu phẳng & 6 ngôn ngữ', cat: 'Frontend / UX', status: 'done', note: 'DESIGN_SYSTEM.md + TopNav 3 vùng + Smart Tools DT01–DT20.' },
              { item: 'Kiểm soát hiển thị PII (Labo, Màn hình chờ, Thông báo, Ctrl+K)', cat: 'Bảo mật dữ liệu', status: 'done', note: 'Áp dụng ở tầng UI demo; vẫn cần cưỡng chế lại ở SQL RLS.' },
              { item: 'Tài liệu migration SQL (001 → 004) & mô hình RLS', cat: 'Database', status: 'ready', note: 'Đã soạn đủ schema & RLS; chưa chạy lên Supabase Postgres thật.' },
              { item: 'Xác thực thật (Supabase Auth / MFA / Session Server)', cat: 'Identity', status: 'pending', note: 'Bắt buộc hoàn tất trước khi nhập dữ liệu bệnh nhân thật.' },
              { item: 'Thanh toán PayOS HMAC webhook & hóa đơn điện tử', cat: 'Finance', status: 'pending', note: 'Hiện là mô phỏng trạng thái phía client.' },
              { item: 'SMTP / SMS / Zalo ZNS gửi thông báo thật', cat: 'Communications', status: 'pending', note: 'Chưa gắn thông tin xác thực nhà cung cấp.' },
              { item: 'Kiểm thử E2E Playwright & pentest độc lập', cat: 'QA / Security', status: 'not_run', note: 'Chưa thực thi Playwright trong sandbox; mới kiểm tra build/lint.' },
              { item: 'Triển khai live Vercel (https://denhub-iota.vercel.app)', cat: 'Deployment', status: 'pending', note: 'Đã cấu hình vercel.json & canonical URL; cần đẩy CI/CD từ tài khoản Vercel.' },
            ].map((g) => (
              <tr key={g.item}>
                <td className="py-2.5 px-4 font-medium text-[#0F2233]">{g.item}</td>
                <td className="py-2.5 px-4 text-[#5D6F80]">{g.cat}</td>
                <td className="py-2.5 px-4 font-medium">
                  <span className={g.status === 'done' ? 'text-[#117A54]' : g.status === 'ready' ? 'text-[#0B4F54]' : g.status === 'not_run' ? 'text-[#B42318]' : 'text-[#A65C08]'}>
                    {g.status === 'done' ? 'Hoàn tất (Demo)' : g.status === 'ready' ? 'Sẵn sàng cấu hình' : g.status === 'not_run' ? 'Chưa thực thi' : 'Chờ tích hợp thật'}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-[#3E5163]">{g.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Brand Identity Kit Preview & Downloads */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#0F2233]">Bộ nhận diện thương hiệu DENHUB</h3>
            <p className="text-xs text-[#5D6F80] mt-0.5">Đã gắn trực tiếp vào thanh điều hướng, thanh bên, chân trang, favicon trình duyệt và ảnh chia sẻ OpenGraph.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="border border-[#D6E2E4] rounded-md p-3 flex flex-col justify-between gap-3 bg-[#F7FAFA]">
            <div className="aspect-square bg-white border border-[#E6EEF0] rounded flex items-center justify-center p-4">
              <img src="/brand/denhub-logo.jpg" alt="DENHUB Logo" className="max-h-full max-w-full object-contain" referrerPolicy="no-referrer" />
            </div>
            <div>
              <p className="font-semibold text-[#0F2233]">Logo chính (1:1)</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a href="/brand/denhub-logo.jpg" download="denhub-logo.jpg" className="text-[#0B4F54] hover:underline font-medium">Tải JPG</a>
                <a href="/brand/denhub-logo.svg" download="denhub-logo.svg" className="text-[#0B4F54] hover:underline font-medium">Tải SVG ngang</a>
              </div>
            </div>
          </div>

          <div className="border border-[#D6E2E4] rounded-md p-3 flex flex-col justify-between gap-3 bg-[#F7FAFA]">
            <div className="aspect-square bg-[#0B4F54] rounded flex items-center justify-center p-4">
              <img src="/brand/denhub-avatar.svg" alt="DENHUB Avatar" className="w-full h-full object-contain rounded-full" referrerPolicy="no-referrer" />
            </div>
            <div>
              <p className="font-semibold text-[#0F2233]">Avatar mạng xã hội (1:1)</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a href="/brand/denhub-avatar.svg" download="denhub-avatar.svg" className="text-[#0B4F54] hover:underline font-medium">Tải SVG</a>
                <a href="/brand/denhub-favicon.jpg" download="denhub-avatar.jpg" className="text-[#0B4F54] hover:underline font-medium">Tải JPG</a>
              </div>
            </div>
          </div>

          <div className="border border-[#D6E2E4] rounded-md p-3 flex flex-col justify-between gap-3 bg-[#F7FAFA]">
            <div className="aspect-square bg-[#0B4F54] rounded flex items-center justify-center p-4">
              <img src="/brand/denhub-favicon.jpg" alt="DENHUB Favicon" className="w-full h-full object-contain rounded" referrerPolicy="no-referrer" />
            </div>
            <div>
              <p className="font-semibold text-[#0F2233]">Favicon & App Icon</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a href="/favicon.svg" download="favicon.svg" className="text-[#0B4F54] hover:underline font-medium">Tải SVG</a>
                <a href="/brand/denhub-favicon.jpg" download="denhub-favicon.jpg" className="text-[#0B4F54] hover:underline font-medium">Tải JPG</a>
              </div>
            </div>
          </div>

          <div className="border border-[#D6E2E4] rounded-md p-3 flex flex-col justify-between gap-3 bg-[#F7FAFA]">
            <div className="aspect-square bg-[#EFF7F6] rounded flex items-center justify-center overflow-hidden border border-[#E6EEF0]">
              <img src="/brand/denhub-thumbnail.jpg" alt="DENHUB Social Thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div>
              <p className="font-semibold text-[#0F2233]">Thumbnail OG (16:9)</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a href="/brand/denhub-thumbnail.jpg" download="denhub-thumbnail.jpg" className="text-[#0B4F54] hover:underline font-medium">Tải JPG (16:9)</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
