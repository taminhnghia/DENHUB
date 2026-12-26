import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Briefcase } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import type { CourseItem, JobListing } from '../../types/denhub';
import { Button, Modal, Pagination, SafeImage, SectionHeading } from '../../components/ui/Primitives';

export const AcademyPage: React.FC = () => {
  const { courses, enrollCourse, completeCourseQuiz, locale } = useDenhub();
  const [format, setFormat] = useState('');
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);

  const filtered = courses.filter((c) => !format || c.format === format);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="DENHUB Academy — Đào tạo & hội thảo nha khoa (30 khóa mẫu)"
        subtitle="Chứng nhận hoàn thành trên nền tảng chỉ ghi nhận tiến độ học tập nội bộ, tách biệt với chứng chỉ hành nghề được cấp phép chính thức."
      />

      <div className="flex flex-wrap gap-2 mb-6">
        {['', 'online', 'workshop', 'hybrid'].map((f) => (
          <button
            key={f}
            onClick={() => setFormat(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              format === f ? 'bg-[#0B4F54] text-white border-[#0B4F54]' : 'bg-white text-[#3E5163] border-[#D6E2E4]'
            }`}
          >
            {f === '' ? 'Tất cả hình thức' : f === 'online' ? 'Trực tuyến' : f === 'workshop' ? 'Thực hành trực tiếp' : 'Kết hợp'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => (
          <article key={c.id} className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden flex flex-col">
            <div className="aspect-[16/9] bg-[#EFF7F6] overflow-hidden">
              <SafeImage src={c.image} alt={c.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <p className="text-xs text-[#5D6F80]">
                {c.format === 'online' ? 'Trực tuyến' : c.format === 'workshop' ? 'Workshop' : 'Hybrid'} · {c.hours} giờ · {c.enrolledCount} học viên
              </p>
              <h3 className="text-sm font-semibold text-[#0F2233] mt-1 leading-snug">{c.title}</h3>
              <p className="text-xs text-[#3E5163] mt-1">{c.instructor}</p>

              {c.enrolled && (
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-[#5D6F80] mb-1">
                    <span>Tiến độ</span>
                    <span className="tabular-nums">{c.progressPct}%</span>
                  </div>
                  <div className="h-1.5 bg-[#EFF7F6] rounded overflow-hidden">
                    <div className="h-full bg-[#0B4F54]" style={{ width: `${c.progressPct}%` }} />
                  </div>
                </div>
              )}

              <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#EFF7F6]">
                <span className="text-sm font-mono font-semibold text-[#0B4F54] tabular-nums">
                  {c.feeVnd === 0 ? 'Miễn phí' : formatVnd(c.feeVnd, locale)}
                </span>
                {c.completed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#117A54]">
                    <Award className="w-3.5 h-3.5" /> Đã hoàn thành
                  </span>
                ) : c.enrolled ? (
                  <Button size="sm" onClick={() => { setActiveCourse(c); setSelectedAns(null); }}>Làm bài kiểm tra</Button>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => enrollCourse(c.id)}>Ghi danh</Button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <Modal open={!!activeCourse} onClose={() => setActiveCourse(null)} title="Kiểm tra kiến thức khóa học">
        {activeCourse && (
          <div className="space-y-4">
            <p className="text-sm font-medium text-[#0F2233]">{activeCourse.quizQuestion.q}</p>
            <div className="space-y-2">
              {activeCourse.quizQuestion.options.map((opt, idx) => (
                <label key={idx} className="flex items-start gap-2.5 p-3 border border-[#D6E2E4] rounded-md text-xs cursor-pointer hover:bg-[#F7FAFA]">
                  <input type="radio" name="quiz" checked={selectedAns === idx} onChange={() => setSelectedAns(idx)} className="mt-0.5" />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
            <p className="text-[11px] text-[#5D6F80]">
              Lưu ý: Chứng nhận hoàn thành DENHUB Academy không thay thế chứng chỉ đào tạo liên tục (CME) được cơ quan có thẩm quyền cấp phép.
            </p>
            <Button
              className="w-full"
              disabled={selectedAns === null}
              onClick={() => {
                completeCourseQuiz(activeCourse.id, selectedAns === activeCourse.quizQuestion.answerIndex);
                if (selectedAns === activeCourse.quizQuestion.answerIndex) setActiveCourse(null);
              }}
            >
              Nộp bài kiểm tra
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export const CareersPage: React.FC = () => {
  const { jobs, applyJob, tr } = useDenhub();
  const [roleType, setRoleType] = useState('');
  const [city, setCity] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const cities = useMemo(() => Array.from(new Set(jobs.map((j) => j.city))), [jobs]);
  const filtered = jobs.filter((j) => (!roleType || j.roleType === roleType) && (!city || j.city === city));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const roleLabels: Record<JobListing['roleType'], string> = {
    dentist: 'Bác sĩ RHM',
    assistant: 'Điều dưỡng / Trợ thủ',
    lab_tech: 'KTV Labo',
    admin: 'Quản lý phòng khám',
    sales: 'Kinh doanh vật tư',
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="DENHUB Careers — Tuyển dụng ngành nha khoa (100 tin mẫu)"
        subtitle="Kết nối bác sĩ, trợ thủ, kỹ thuật viên labo và nhân sự vận hành với các tổ chức nha khoa."
      />

      <div className="bg-white border border-[#D6E2E4] rounded-md p-4 mb-6 flex flex-wrap gap-3">
        <select value={roleType} onChange={(e) => { setRoleType(e.target.value); setPage(1); }} className="h-9 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md">
          <option value="">Tất cả vị trí</option>
          {(Object.keys(roleLabels) as JobListing['roleType'][]).map((rt) => (
            <option key={rt} value={rt}>{roleLabels[rt]}</option>
          ))}
        </select>
        <select value={city} onChange={(e) => { setCity(e.target.value); setPage(1); }} className="h-9 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md">
          <option value="">{tr('allCities')}</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <span className="ml-auto self-center text-xs text-[#5D6F80] tabular-nums">{filtered.length} tin tuyển dụng</span>
      </div>

      <div className="bg-white border border-[#D6E2E4] rounded-md divide-y divide-[#EFF7F6]">
        {paged.map((job) => (
          <div key={job.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#5D6F80]">
                {roleLabels[job.roleType]} · {job.city} · Đăng {job.postedAt}
              </p>
              <h3 className="text-sm font-semibold text-[#0F2233] mt-0.5">{job.title}</h3>
              <p className="text-xs text-[#3E5163] mt-0.5 inline-flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#0B4F54]" /> {job.organizationName} · Thu nhập tham khảo: {job.salaryRange}
              </p>
            </div>
            {job.applied ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#117A54] shrink-0">
                <CheckCircle2 className="w-4 h-4" /> Đã ứng tuyển
              </span>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => applyJob(job.id)}>Ứng tuyển mẫu</Button>
            )}
          </div>
        ))}
      </div>

      <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} prevLabel={tr('prev')} nextLabel={tr('next')} pageLabel={tr('pageOf')} />
    </div>
  );
};
