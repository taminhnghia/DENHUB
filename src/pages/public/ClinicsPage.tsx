import React, { useEffect, useMemo, useState } from 'react';
import { Heart, MapPin, Clock, Scale, ArrowLeft, Phone } from 'lucide-react';
import { specialtyLabel, formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { DentalAvailabilityService } from '../../services/geo/availabilityService';
import { Button, EmptyState, Modal, Pagination, SafeImage, SectionHeading } from '../../components/ui/Primitives';

export const ClinicsPage: React.FC = () => {
  const { dataset, appointments, navigate, locale, tr, favorites, toggleFavorite, compareIds, toggleCompare, clearCompare } = useDenhub();
  const params = new URLSearchParams(window.location.search);

  const [query, setQuery] = useState(params.get('q') || '');
  const [city, setCity] = useState(params.get('city') || '');
  const [specialty, setSpecialty] = useState(params.get('specialty') || '');
  const [priceBand, setPriceBand] = useState(params.get('price') || '');
  const [minRating, setMinRating] = useState(params.get('rating') || '');
  const [onlyOpen24h, setOnlyOpen24h] = useState(params.get('time') === '24h');
  const [onlyTourism, setOnlyTourism] = useState(params.get('tourism') === '1');
  const [sortBy, setSortBy] = useState<'rating' | 'reviews' | 'chairs'>('rating');
  const [page, setPage] = useState(1);
  const [compareOpen, setCompareOpen] = useState(false);

  const pageSize = 9;
  const cities = useMemo(() => Array.from(new Set(dataset.branches.map((b) => b.city))), [dataset.branches]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.branches
      .filter((b) => {
        if (city && b.city !== city) return false;
        if (specialty && !b.specialties.includes(specialty)) return false;
        if (priceBand && b.priceBand !== priceBand) return false;
        if (minRating && b.rating < Number(minRating)) return false;
        if (onlyOpen24h && !b.open24h) return false;
        if (onlyTourism && !b.dentalTourismReady) return false;
        if (q && !`${b.name} ${b.district} ${b.city} ${b.address}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'reviews') return b.reviewCount - a.reviewCount;
        if (sortBy === 'chairs') return b.chairCount - a.chairCount;
        return b.rating - a.rating;
      });
  }, [city, dataset.branches, minRating, onlyOpen24h, onlyTourism, priceBand, query, sortBy, specialty]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const compared = dataset.branches.filter((b) => compareIds.includes(b.id));

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="Danh bạ phòng khám & cơ sở nha khoa (Dữ liệu mẫu)"
        subtitle="Lọc theo tỉnh thành, chuyên khoa, trực cấp cứu 24/7, lưu yêu thích và so sánh tối đa 3 cơ sở."
        action={
          compareIds.length > 0 && (
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => setCompareOpen(true)}>
                <Scale className="w-3.5 h-3.5" /> {tr('compare')} ({compareIds.length})
              </Button>
              <Button size="sm" variant="ghost" onClick={clearCompare}>
                Xóa chọn
              </Button>
            </div>
          )
        }
      />

      {/* Filter bar */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
          placeholder="Tên phòng khám, quận..."
          className="h-9 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md lg:col-span-2 focus:outline-none focus:border-[#0B4F54]"
        />
        <select
          value={city}
          onChange={(e) => { setCity(e.target.value); setPage(1); }}
          className="h-9 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
        >
          <option value="">{tr('allCities')}</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={specialty}
          onChange={(e) => { setSpecialty(e.target.value); setPage(1); }}
          className="h-9 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
        >
          <option value="">{tr('allSpecialties')}</option>
          {['general', 'preventive', 'orthodontics', 'implant', 'prosthodontics', 'endodontics', 'periodontics', 'pediatric', 'oral_surgery', 'cosmetic'].map((sp) => (
            <option key={sp} value={sp}>{specialtyLabel(sp, locale)}</option>
          ))}
        </select>
        <select
          value={priceBand}
          onChange={(e) => { setPriceBand(e.target.value); setPage(1); }}
          aria-label="Khoảng giá"
          className="h-9 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
        >
          <option value="">{locale === 'vi' ? 'Mọi khoảng giá' : 'All price bands'}</option>
          <option value="$">$ · {locale === 'vi' ? 'Tiết kiệm' : 'Standard'}</option>
          <option value="$$">$$ · {locale === 'vi' ? 'Trung cấp' : 'Mid-range'}</option>
          <option value="$$$">$$$ · {locale === 'vi' ? 'Cao cấp' : 'Premium'}</option>
        </select>
        <select
          value={minRating}
          onChange={(e) => { setMinRating(e.target.value); setPage(1); }}
          aria-label="Đánh giá tối thiểu"
          className="h-9 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
        >
          <option value="">{locale === 'vi' ? 'Mọi đánh giá' : 'Any rating'}</option>
          <option value="4.5">4.5+</option>
          <option value="4.7">4.7+</option>
          <option value="4.9">4.9+</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="h-9 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
        >
          <option value="rating">{locale === 'vi' ? 'Đánh giá cao nhất' : 'Highest rated'}</option>
          <option value="reviews">{locale === 'vi' ? 'Nhiều lượt đánh giá' : 'Most reviewed'}</option>
          <option value="chairs">{locale === 'vi' ? 'Quy mô ghế máy' : 'Largest capacity'}</option>
        </select>
        <div className="flex items-center gap-3 text-xs text-[#3E5163]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={onlyOpen24h} onChange={(e) => setOnlyOpen24h(e.target.checked)} />
            <span>24/7</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={onlyTourism} onChange={(e) => setOnlyTourism(e.target.checked)} />
            <span>Du lịch</span>
          </label>
        </div>
      </div>

      <p className="text-xs text-[#5D6F80] mb-4 tabular-nums">
        Hiển thị {paged.length} / {filtered.length} {tr('resultsCount')}
      </p>

      {paged.length === 0 ? (
        <EmptyState title={tr('noResults')} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paged.map((b) => {
            const isFav = favorites.includes(b.id);
            const isComp = compareIds.includes(b.id);
            return (
              <article key={b.id} className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-[#EFF7F6] overflow-hidden">
                  <SafeImage src={b.image} alt={b.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-xs text-[#5D6F80]">
                    {b.city} · {b.district} · {b.priceBand}
                    {b.verified && ' · Xác minh mẫu'}
                    {b.sponsored && ' · Tài trợ'}
                  </p>
                  <h3 className="text-base font-semibold text-[#0F2233] mt-1">{b.name}</h3>
                  <p className="text-xs text-[#5D6F80] mt-2 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {b.openingHours} · <span className="tabular-nums">{b.chairCount} ghế</span>
                  </p>
                  <p className="text-xs text-[#3E5163] mt-1.5">{b.specialties.map((s) => specialtyLabel(s, locale)).join(' / ')}</p>
                  <p className="text-xs text-[#117A54] font-medium mt-1 tabular-nums">
                    Còn {DentalAvailabilityService.getAvailableCount(appointments, b.id)} khung giờ trống hôm nay
                  </p>

                  <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#EFF7F6]">
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={() => navigate(`/clinics/${b.slug}`)}>{tr('viewDetail')}</Button>
                      <Button size="sm" variant={isComp ? 'primary' : 'secondary'} onClick={() => toggleCompare(b.id)}>
                        {isComp ? 'Đã chọn' : tr('compare')}
                      </Button>
                    </div>
                    <button
                      onClick={() => toggleFavorite(b.id)}
                      className={`p-2 rounded border cursor-pointer ${isFav ? 'border-[#B42318] text-[#B42318]' : 'border-[#D6E2E4] text-[#5D6F80]'}`}
                      aria-label={tr('saveFavorite')}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Pagination
        page={safePage}
        totalPages={totalPages}
        onPageChange={setPage}
        prevLabel={tr('prev')}
        nextLabel={tr('next')}
        pageLabel={tr('pageOf')}
      />

      <Modal open={compareOpen} onClose={() => setCompareOpen(false)} title="So sánh phòng khám (Dữ liệu mẫu)" maxWidth="max-w-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#D6E2E4] text-left text-xs text-[#5D6F80]">
                <th className="py-2 pr-3">Tiêu chí</th>
                {compared.map((c) => (
                  <th key={c.id} className="py-2 px-3 font-semibold text-[#0F2233]">{c.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6] text-xs">
              <tr><td className="py-2.5 pr-3 text-[#5D6F80]">Địa điểm</td>{compared.map((c) => <td key={c.id} className="py-2.5 px-3">{c.district}, {c.city}</td>)}</tr>
              <tr><td className="py-2.5 pr-3 text-[#5D6F80]">Giờ mở cửa</td>{compared.map((c) => <td key={c.id} className="py-2.5 px-3">{c.openingHours}</td>)}</tr>
              <tr><td className="py-2.5 pr-3 text-[#5D6F80]">Quy mô ghế</td>{compared.map((c) => <td key={c.id} className="py-2.5 px-3 tabular-nums">{c.chairCount} ghế · {c.roomCount} phòng</td>)}</tr>
              <tr><td className="py-2.5 pr-3 text-[#5D6F80]">Đánh giá mẫu</td>{compared.map((c) => <td key={c.id} className="py-2.5 px-3 tabular-nums">{c.rating} / 5 ({c.reviewCount})</td>)}</tr>
              <tr><td className="py-2.5 pr-3 text-[#5D6F80]">Phân khúc giá</td>{compared.map((c) => <td key={c.id} className="py-2.5 px-3">{c.priceBand}</td>)}</tr>
              <tr><td className="py-2.5 pr-3 text-[#5D6F80]">Bảo hiểm liên kết</td>{compared.map((c) => <td key={c.id} className="py-2.5 px-3">{c.insuranceAccepted.join(', ')}</td>)}</tr>
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
};

export const ClinicDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { dataset, appointments, reviews, navigate, locale, tr } = useDenhub();
  const branch = dataset.branches.find((b) => b.slug === slug) || dataset.branches[0];
  useEffect(() => {
    try {
      const raw = localStorage.getItem('denhub_recent_clinics_v1');
      const prev: string[] = raw ? JSON.parse(raw) : [];
      const next = [branch.id, ...prev.filter((id) => id !== branch.id)].slice(0, 6);
      localStorage.setItem('denhub_recent_clinics_v1', JSON.stringify(next));
    } catch {
      // ignore storage errors in restricted contexts
    }
  }, [branch.id]);
  const doctors = dataset.practitioners.filter((d) => d.branchId === branch.id);
  const displayDoctors = doctors.length > 0 ? doctors : dataset.practitioners.slice(0, 4);
  const openSlotsToday = DentalAvailabilityService.getAvailableCount(appointments, branch.id);
  const branchReviews = reviews.filter((r) => r.targetType === 'branch' && r.targetId === branch.id && r.status === 'approved');

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate('/clinics')} className="inline-flex items-center gap-1.5 text-sm text-[#3E5163] hover:text-[#0B4F54] mb-5 cursor-pointer">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh bạ phòng khám
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-8">
        <div className="lg:col-span-7 bg-white border border-[#D6E2E4] rounded-md overflow-hidden min-h-[280px]">
          <SafeImage src={branch.image} alt={branch.name} className="w-full h-full object-cover" />
        </div>
        <div className="lg:col-span-5 bg-white border border-[#D6E2E4] rounded-md p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#0B4F54] font-medium">
              {branch.verified ? 'Xác minh mẫu' : 'Chưa xác minh'} · {branch.open24h ? 'Cấp cứu 24/7' : 'Phòng khám nha khoa'} · {branch.priceBand}
            </p>
            <h1 className="text-2xl font-bold text-[#0F2233] mt-2">{branch.name}</h1>
            <p className="text-sm text-[#3E5163] mt-3 flex items-start gap-2">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#0B4F54]" /> {branch.address}
            </p>
            <p className="text-sm text-[#3E5163] mt-2 flex items-center gap-2">
              <Phone className="w-4 h-4 shrink-0 text-[#0B4F54]" /> {branch.phone}
            </p>
            <p className="text-sm text-[#3E5163] mt-2 flex items-center gap-2">
              <Clock className="w-4 h-4 shrink-0 text-[#0B4F54]" /> {branch.openingHours}
            </p>
            <div className="mt-4 pt-4 border-t border-[#EFF7F6] text-xs text-[#5D6F80] space-y-1">
              <p className="font-medium text-[#117A54] tabular-nums">Lịch trống hôm nay: {openSlotsToday} khung giờ khả dụng</p>
              <p>Quy mô: {branch.chairCount} ghế điều trị · {branch.roomCount} phòng chức năng</p>
              <p>Tiện ích: Có lối đi tiếp cận xe lăn · Bãi đỗ xe (mẫu) · {branch.dentalTourismReady ? 'Hỗ trợ khách quốc tế' : 'Nội địa'}</p>
              <p>Bảo hiểm hỗ trợ: {branch.insuranceAccepted.join(', ')}</p>
              <p>Đánh giá mẫu: {branch.rating} / 5 ({branch.reviewCount} lượt)</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={() => navigate(`/booking?branchId=${branch.id}`)}>{tr('bookNow')}</Button>
            <Button variant="secondary" onClick={() => navigate(`/map?focus=${branch.id}`)}>Xem trên bản đồ</Button>
          </div>
        </div>
      </div>

      <section className="mb-8">
        <SectionHeading title="Đội ngũ bác sĩ phụ trách (Mẫu)" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayDoctors.map((dr) => (
            <div key={dr.id} className="bg-white border border-[#D6E2E4] rounded-md p-4">
              <p className="text-xs text-[#5D6F80]">{specialtyLabel(dr.specialty, locale)} · {dr.yearsExperience} năm</p>
              <h3 className="text-sm font-semibold text-[#0F2233] mt-1">{dr.name}</h3>
              <p className="text-xs text-[#3E5163] mt-1">{dr.title}</p>
              <p className="text-xs font-mono text-[#0F2233] mt-2 tabular-nums">Khám: {formatVnd(dr.consultationFeeVnd, locale)}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="secondary" className="flex-1" onClick={() => navigate(`/booking?branchId=${branch.id}&doctorId=${dr.id}`)}>
                  Đặt lịch
                </Button>
                <Button size="sm" variant="ghost" onClick={() => navigate(`/dentists/${dr.slug}`)}>Hồ sơ</Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <SectionHeading title="Dịch vụ & khoảng giá tham khảo" subtitle="Chi phí chính thức do bác sĩ chỉ định sau khi thăm khám lâm sàng." />
        <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
          <table className="w-full text-xs min-w-[600px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2.5 px-4">Dịch vụ</th>
                <th className="py-2.5 px-4">Chuyên khoa</th>
                <th className="py-2.5 px-4 text-right">Khoảng giá tham khảo</th>
                <th className="py-2.5 px-4 text-right">Đặt khám</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {dataset.services.slice(0, 8).map((srv) => (
                <tr key={srv.id}>
                  <td className="py-2.5 px-4 font-medium text-[#0F2233]">{locale === 'vi' ? srv.nameVi : srv.nameEn}</td>
                  <td className="py-2.5 px-4 text-[#3E5163]">{specialtyLabel(srv.specialty, locale)}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">{formatVnd(srv.priceMinVnd, locale)} – {formatVnd(srv.priceMaxVnd, locale)}</td>
                  <td className="py-2.5 px-4 text-right">
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/booking?branchId=${branch.id}&serviceId=${srv.id}`)}>Đặt lịch</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {branchReviews.length > 0 && (
        <section>
          <SectionHeading title="Đánh giá đã kiểm duyệt (Dữ liệu mẫu)" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {branchReviews.map((rv) => (
              <div key={rv.id} className="bg-white border border-[#D6E2E4] rounded-md p-4 text-xs">
                <div className="flex justify-between text-[#5D6F80]">
                  <span className="font-medium text-[#0F2233]">{rv.authorLabel}</span>
                  <span className="font-mono">{rv.rating}/5 · {rv.createdAt}</span>
                </div>
                <p className="text-[#3E5163] mt-2 leading-relaxed">{rv.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
