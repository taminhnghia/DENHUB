import React, { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { formatVnd, specialtyLabel } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, Pagination, SafeImage, SectionHeading } from '../../components/ui/Primitives';

export const DentistsPage: React.FC = () => {
  const { dataset, navigate, locale, tr } = useDenhub();
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.practitioners.filter((dr) => {
      if (specialty && dr.specialty !== specialty) return false;
      if (q && !`${dr.name} ${dr.title} ${dr.licenseCode}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [dataset.practitioners, query, specialty]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="Đội ngũ bác sĩ nha khoa (100 hồ sơ mẫu)"
        subtitle="Toàn bộ mã chứng chỉ hành nghề đều là số định danh giả lập (DEMO-CCHN)."
      />
      <div className="bg-white border border-[#D6E2E4] rounded-md p-4 mb-6 flex flex-wrap gap-3">
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
          placeholder="Tìm tên bác sĩ hoặc chuyên môn..."
          className="h-9 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md flex-1 min-w-[220px] focus:outline-none focus:border-[#0B4F54]"
        />
        <select
          value={specialty}
          onChange={(e) => { setSpecialty(e.target.value); setPage(1); }}
          className="h-9 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
        >
          <option value="">{tr('allSpecialties')}</option>
          {['general', 'preventive', 'orthodontics', 'implant', 'prosthodontics', 'endodontics', 'periodontics', 'pediatric', 'oral_surgery', 'cosmetic'].map((s) => (
            <option key={s} value={s}>{specialtyLabel(s, locale)}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {paged.map((dr) => (
          <article key={dr.id} className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#EFF7F6] overflow-hidden">
              <SafeImage src={dr.image} alt={dr.name} className="w-full h-full object-cover object-top" />
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <p className="text-xs text-[#5D6F80]">{specialtyLabel(dr.specialty, locale)} · {dr.yearsExperience} năm</p>
              <h3 className="text-sm font-semibold text-[#0F2233] mt-1">{dr.name}</h3>
              <p className="text-xs text-[#3E5163] mt-0.5">{dr.title}</p>
              <p className="text-xs font-mono text-[#5D6F80] mt-2">{dr.licenseCode}</p>
              <div className="mt-auto pt-3 flex items-center justify-between border-t border-[#EFF7F6]">
                <span className="text-xs font-mono font-medium text-[#0F2233] tabular-nums">{formatVnd(dr.consultationFeeVnd, locale)}</span>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/dentists/${dr.slug}`)}>{tr('viewDetail')}</Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} prevLabel={tr('prev')} nextLabel={tr('next')} pageLabel={tr('pageOf')} />
    </div>
  );
};

export const DentistDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { dataset, reviews, navigate, locale } = useDenhub();
  const dr = dataset.practitioners.find((d) => d.slug === slug) || dataset.practitioners[0];
  const branch = dataset.branches.find((b) => b.id === dr.branchId) || dataset.branches[0];
  const docReviews = reviews.filter((r) => r.targetType === 'practitioner' && r.targetId === dr.id && r.status === 'approved');
  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <button onClick={() => navigate('/dentists')} className="inline-flex items-center gap-1.5 text-sm text-[#3E5163] hover:text-[#0B4F54] cursor-pointer">
        <ArrowLeft className="w-4 h-4" /> Danh sách bác sĩ
      </button>
      <div className="bg-white border border-[#D6E2E4] rounded-md p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5">
          <SafeImage src={dr.image} alt={dr.name} className="w-full aspect-[4/3] object-cover object-top rounded-md" />
        </div>
        <div className="md:col-span-7 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#0B4F54] font-medium">{specialtyLabel(dr.specialty, locale)} · {dr.yearsExperience} năm kinh nghiệm</p>
            <h1 className="text-2xl font-bold text-[#0F2233] mt-1">{dr.name}</h1>
            <p className="text-sm text-[#3E5163] mt-1">{dr.title}</p>
            <dl className="mt-4 space-y-2 text-sm border-t border-[#EFF7F6] pt-4">
              <div className="flex justify-between gap-3"><dt className="text-[#5D6F80]">Cơ sở chính:</dt><dd className="text-[#0F2233] font-medium text-right">{branch.name}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-[#5D6F80]">Chứng chỉ giả lập:</dt><dd className="font-mono text-xs">{dr.licenseCode} (Chưa xác thực cơ quan nhà nước)</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-[#5D6F80]">Ngôn ngữ hỗ trợ:</dt><dd className="uppercase text-xs font-mono">{dr.languages.join(', ')}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-[#5D6F80]">Lịch làm việc:</dt><dd>{dr.scheduleDays.join(', ')}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-[#5D6F80]">Phí khám tham khảo:</dt><dd className="font-mono font-medium tabular-nums">{formatVnd(dr.consultationFeeVnd, locale)}</dd></div>
            </dl>
          </div>
          <Button className="mt-6 w-fit" onClick={() => navigate(`/booking?branchId=${branch.id}&doctorId=${dr.id}`)}>
            Đặt lịch với bác sĩ này
          </Button>
        </div>
      </div>

      {docReviews.length > 0 && (
        <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
          <h2 className="text-sm font-semibold text-[#0F2233] mb-3">Đánh giá từ người bệnh (Mẫu đã kiểm duyệt)</h2>
          <div className="space-y-3 text-xs">
            {docReviews.map((rv) => (
              <div key={rv.id} className="p-3 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
                <p className="font-medium text-[#0F2233]">{rv.authorLabel} · {rv.rating}/5</p>
                <p className="text-[#3E5163] mt-1">{rv.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const ServicesPage: React.FC = () => {
  const { dataset, navigate, locale } = useDenhub();
  const [cat, setCat] = useState('');
  const filtered = dataset.services.filter((s) => !cat || s.specialty === cat);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="Danh mục dịch vụ & bảng giá tham khảo"
        subtitle="Mức giá chỉ mang tính chất minh bạch tham khảo trước thăm khám. Kế hoạch điều trị chính thức được bác sĩ lập và có đồng thuận bệnh nhân."
      />
      <div className="flex flex-wrap gap-1.5 mb-6">
        <button onClick={() => setCat('')} className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${!cat ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white text-[#3E5163] border-[#D6E2E4]'}`}>
          Tất cả
        </button>
        {Array.from(new Set(dataset.services.map((s) => s.specialty))).map((sp) => (
          <button key={sp} onClick={() => setCat(sp)} className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${cat === sp ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white text-[#3E5163] border-[#D6E2E4]'}`}>
            {specialtyLabel(sp, locale)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((srv) => (
          <div key={srv.id} className="bg-white border border-[#D6E2E4] rounded-md p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#5D6F80] font-mono">{srv.code} · {specialtyLabel(srv.specialty, locale)} · {srv.durationMin} phút</p>
              <h3 className="text-base font-semibold text-[#0F2233] mt-1">{locale === 'vi' ? srv.nameVi : srv.nameEn}</h3>
              <p className="text-sm font-mono font-medium text-[#0B4F54] mt-2 tabular-nums">
                {formatVnd(srv.priceMinVnd, locale)} – {formatVnd(srv.priceMaxVnd, locale)}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#EFF7F6] flex gap-2">
              <Button size="sm" onClick={() => navigate(`/booking?serviceId=${srv.id}`)}>Đặt lịch</Button>
              <Button size="sm" variant="secondary" onClick={() => navigate(`/services/${srv.slug}`)}>Xem quy trình</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ServiceDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { dataset, navigate, locale } = useDenhub();
  const srv = dataset.services.find((s) => s.slug === slug) || dataset.services[0];
  const steps = locale === 'vi' ? srv.stepsVi : srv.stepsEn;
  const related = dataset.services.filter((x) => x.specialty === srv.specialty && x.id !== srv.id).slice(0, 3);

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <button onClick={() => navigate('/services')} className="inline-flex items-center gap-1.5 text-sm text-[#3E5163] hover:text-[#0B4F54] cursor-pointer">
        <ArrowLeft className="w-4 h-4" /> Danh mục 16 dịch vụ
      </button>
      <div className="bg-white border border-[#D6E2E4] rounded-md p-6">
        <p className="text-xs font-mono text-[#5D6F80]">{srv.code} · {specialtyLabel(srv.specialty, locale)}</p>
        <h1 className="text-2xl font-bold text-[#0F2233] mt-1">{locale === 'vi' ? srv.nameVi : srv.nameEn}</h1>
        {srv.descriptionVi && <p className="text-sm text-[#3E5163] mt-2 leading-relaxed">{srv.descriptionVi}</p>}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md p-4">
          <div><p className="text-xs text-[#5D6F80]">Khoảng giá tham khảo</p><p className="font-mono font-semibold text-[#0B4F54] mt-0.5 tabular-nums">{formatVnd(srv.priceMinVnd, locale)} – {formatVnd(srv.priceMaxVnd, locale)}</p></div>
          <div><p className="text-xs text-[#5D6F80]">Thời lượng dự kiến</p><p className="font-semibold text-[#0F2233] mt-0.5 tabular-nums">{srv.durationMin} phút</p></div>
          <div><p className="text-xs text-[#5D6F80]">Bảo hành tham khảo</p><p className="font-semibold text-[#0F2233] mt-0.5 tabular-nums">{srv.warrantyMonths > 0 ? `${srv.warrantyMonths} tháng` : 'Theo chỉ định'}</p></div>
        </div>
        <h2 className="text-base font-semibold text-[#0F2233] mt-6 mb-3">Quy trình thực hiện tiêu chuẩn</h2>
        <ol className="space-y-2.5 text-sm text-[#3E5163]">
          {steps.map((st, idx) => (
            <li key={idx} className="flex gap-3">
              <span className="font-mono text-xs font-semibold text-[#0B4F54] w-6 shrink-0">0{idx + 1}.</span>
              <span>{st}</span>
            </li>
          ))}
        </ol>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
            <p className="font-semibold text-[#0F2233]">Chuẩn bị trước khám</p>
            <p className="text-[#3E5163] mt-1">{srv.preparationVi || 'Mang theo thông tin tiền sử bệnh và dị ứng nếu có.'}</p>
          </div>
          <div className="p-3.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
            <p className="font-semibold text-[#0F2233]">Chăm sóc & tái khám</p>
            <p className="text-[#3E5163] mt-1">{srv.followUpVi || 'Tuân thủ hướng dẫn của bác sĩ điều trị và tái khám đúng hẹn.'}</p>
          </div>
          <div className="p-3.5 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
            <p className="font-semibold text-[#0F2233]">Yêu cầu bác sĩ</p>
            <p className="text-[#3E5163] mt-1">{srv.requirementsVi || 'Bác sĩ Răng Hàm Mặt có chứng chỉ hành nghề hợp lệ.'}</p>
          </div>
        </div>
        <p className="mt-4 text-[11px] text-[#5D6F80]">
          Lưu ý y khoa: Thông tin dịch vụ mang tính tham khảo giáo dục sức khỏe, không phải lời khuyên chẩn đoán cá nhân.
        </p>
        <Button className="mt-5" onClick={() => navigate(`/booking?serviceId=${srv.id}`)}>Đặt lịch tư vấn dịch vụ này</Button>
      </div>

      {related.length > 0 && (
        <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
          <h2 className="text-sm font-semibold text-[#0F2233] mb-3">Dịch vụ cùng chuyên khoa</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {related.map((r) => (
              <button
                key={r.id}
                onClick={() => navigate(`/services/${r.slug}`)}
                className="p-3 border border-[#D6E2E4] rounded text-left hover:border-[#0B4F54] cursor-pointer"
              >
                <p className="font-medium text-[#0F2233]">{locale === 'vi' ? r.nameVi : r.nameEn}</p>
                <p className="font-mono text-[#0B4F54] mt-1">{formatVnd(r.priceMinVnd, locale)}+</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
