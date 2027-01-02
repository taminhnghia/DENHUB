import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Heart,
  ArrowRight,
  ChevronDown,
  Clock,
  ShieldCheck,
  LayoutGrid,
  Command,
  Globe,
  Calculator,
} from 'lucide-react';
import { IMG_HERO, IMG_DENTIST, IMG_LAB, IMG_SUITE } from '../../data/seedData';
import { formatVnd, LOCALES, specialtyLabel } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { DentalAvailabilityService } from '../../services/geo/availabilityService';
import { ECOSYSTEM_HUBS } from '../../config/ecosystemHubs';
import { Button, SafeImage, SectionHeading } from '../../components/ui/Primitives';

const FAQS = [
  {
    q: 'Dữ liệu trên DENHUB hiện tại có phải là thông tin phòng khám và bệnh nhân thật không?',
    a: 'Không. Toàn bộ 12 tổ chức, 30 chi nhánh, 100 bác sĩ, 500 hồ sơ bệnh nhân và các giao dịch đang hiển thị đều là dữ liệu giả lập (demo) nhằm minh họa đầy đủ quy trình vận hành.',
  },
  {
    q: 'Làm thế nào DENHUB hạn chế tình trạng đặt lịch trùng giờ?',
    a: 'Hệ thống kiểm tra trùng lặp theo cả bác sĩ điều trị và ghế nha khoa trên cùng ngày và khung giờ trước khi xác nhận lịch hẹn. Trong bản production, ràng buộc được đặt đồng thời ở tầng server và PostgreSQL.',
  },
  {
    q: 'Phòng khám và xưởng Labo có thể dùng chung một tài khoản không?',
    a: 'Có. DENHUB dùng một hệ thống định danh hợp nhất hỗ trợ nhiều vai trò và tổ chức. Người dùng được phân quyền có thể chuyển đổi không gian làm việc ngay mà không cần đăng nhập lại.',
  },
  {
    q: 'Xưởng Labo có nhìn thấy toàn bộ bệnh án của khách hàng không?',
    a: 'Không. DENHUB Lab áp dụng nguyên tắc tối thiểu dữ liệu: xưởng chỉ nhận mã bệnh nhân nội bộ, vị trí răng, chỉ định phục hình, màu răng và tệp STL.',
  },
];

export const HomePage: React.FC = () => {
  const {
    dataset,
    navigate,
    locale,
    setLocale,
    tr,
    favorites,
    toggleFavorite,
    patients,
    appointments,
    invoices,
    activeAccount,
    switchAccount,
    setCommandOpen,
    envMode,
    setEnvMode,
  } = useDenhub();

  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [priceBand, setPriceBand] = useState('');
  const [minRating, setMinRating] = useState('');
  const [only24h, setOnly24h] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('denhub_recent_clinics_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const cities = useMemo(() => Array.from(new Set(dataset.branches.map((b) => b.city))), [dataset.branches]);
  const featuredClinics = useMemo(() => dataset.branches.slice(0, 6), [dataset.branches]);
  const savedClinics = useMemo(
    () => dataset.branches.filter((b) => favorites.includes(b.id)).slice(0, 4),
    [dataset.branches, favorites],
  );
  const recentClinics = useMemo(
    () =>
      recentIds
        .map((id) => dataset.branches.find((b) => b.id === id))
        .filter((b): b is (typeof dataset.branches)[number] => Boolean(b))
        .slice(0, 4),
    [dataset.branches, recentIds],
  );
  const emergencyClinics = useMemo(() => dataset.branches.filter((b) => b.open24h).slice(0, 4), [dataset.branches]);
  const featuredServices = useMemo(() => dataset.services.filter((s) => s.isFeatured).slice(0, 6), [dataset.services]);

  const openClinicDetail = (branchId: string, slug: string) => {
    const next = [branchId, ...recentIds.filter((id) => id !== branchId)].slice(0, 6);
    setRecentIds(next);
    try {
      localStorage.setItem('denhub_recent_clinics_v1', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    navigate(`/clinics/${slug}`);
  };
  const dynamicFaqs = useMemo(
    () => [
      {
        q: FAQS[0].q,
        a: `Không. Toàn bộ ${dataset.organizations.length} tổ chức, ${dataset.branches.length} chi nhánh, ${dataset.practitioners.length} bác sĩ, ${patients.length} hồ sơ bệnh nhân, ${appointments.length} lịch hẹn và ${invoices.length} hóa đơn đang hiển thị đều là dữ liệu giả lập (demo) nhằm minh họa đầy đủ quy trình vận hành.`,
      },
      FAQS[1],
      FAQS[2],
      FAQS[3],
    ],
    [appointments.length, dataset.branches.length, dataset.organizations.length, dataset.practitioners.length, invoices.length, patients.length],
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (city) params.set('city', city);
    if (specialty) params.set('specialty', specialty);
    if (priceBand) params.set('price', priceBand);
    if (minRating) params.set('rating', minRating);
    if (only24h) params.set('time', '24h');
    navigate(`/clinics${params.toString() ? `?${params.toString()}` : ''}`);
  };
  const isVi = locale === 'vi';

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-5 pb-8">
      {/* Compact Workspace & Demo Control Strip (below top bar, preserving 3-zone header contract) */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-3.5 mb-6 bg-[#EFF7F6] border border-[#D6E2E4] rounded-md text-xs text-[#3E5163]">
        <p className="flex-1 min-w-[220px]">{tr('demoNotice')}</p>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setCommandOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#D6E2E4] rounded hover:border-[#0B4F54] cursor-pointer whitespace-nowrap"
          >
            <Command className="w-3.5 h-3.5" />
            <span>{tr('commandHint')}</span>
          </button>

          <label className="inline-flex items-center gap-1 bg-white border border-[#D6E2E4] rounded px-2 py-1">
            <Globe className="w-3.5 h-3.5 text-[#0B4F54]" />
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as typeof locale)}
              aria-label="Language"
              className="bg-transparent text-xs font-medium text-[#0F2233] focus:outline-none cursor-pointer"
            >
              {LOCALES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>

          {envMode === 'DEMO' && (
            <select
              value={activeAccount.id}
              onChange={(e) => switchAccount(e.target.value)}
              aria-label={tr('switchAccount')}
              className="bg-white border border-[#D6E2E4] rounded px-2 py-1 text-xs font-medium text-[#0F2233] focus:outline-none cursor-pointer max-w-[190px]"
            >
              {dataset.demoAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.titleKey}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={() => setEnvMode(envMode === 'DEMO' ? 'PRODUCTION' : 'DEMO')}
            className={`px-2.5 py-1 rounded border font-medium whitespace-nowrap cursor-pointer ${
              envMode === 'PRODUCTION'
                ? 'bg-[#A65C08] text-white border-[#A65C08]'
                : 'bg-white text-[#0F2233] border-[#D6E2E4] hover:border-[#0B4F54]'
            }`}
          >
            {envMode === 'DEMO' ? tr('envDemo') : tr('envProd')}
          </button>

          <Button size="sm" onClick={() => navigate('/workspace/clinic')}>
            <LayoutGrid className="w-3.5 h-3.5" />
            {tr('openWorkspace')}
          </Button>
        </div>
      </div>

      {/* Hero Split — items-stretch for balanced proportions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-8">
        <div className="lg:col-span-7 bg-white border border-[#D6E2E4] rounded-md p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#0B4F54] mb-3">{tr('tagline')}</p>
            <h1 className="text-3xl sm:text-[42px] font-bold tracking-tight leading-[1.12] text-[#0F2233] text-balance max-w-2xl">
              {tr('heroTitle')}
            </h1>
            <p className="text-sm sm:text-base text-[#3E5163] mt-4 leading-relaxed max-w-xl">
              {tr('heroSubtitle')}
            </p>
          </div>

          {/* Compact consumer search + filter row */}
          <form onSubmit={handleSearch} className="mt-6 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-6 relative">
                <Search className="w-4 h-4 text-[#5D6F80] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={tr('searchPlaceholder')}
                  className="w-full h-10 pl-9 pr-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
                />
              </div>
              <div className="sm:col-span-3">
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  aria-label={isVi ? 'Tỉnh thành' : 'City'}
                  className="w-full h-10 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
                >
                  <option value="">{tr('allCities')}</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <Button type="submit" className="w-full h-10">
                  {tr('searchBtn')}
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                aria-label={isVi ? 'Chuyên khoa' : 'Specialty'}
                className="h-9 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
              >
                <option value="">{tr('allSpecialties')}</option>
                {['general', 'orthodontics', 'implant', 'prosthodontics', 'endodontics', 'pediatric', 'cosmetic'].map((sp) => (
                  <option key={sp} value={sp}>{specialtyLabel(sp, locale)}</option>
                ))}
              </select>
              <select
                value={priceBand}
                onChange={(e) => setPriceBand(e.target.value)}
                aria-label={isVi ? 'Khoảng giá' : 'Price band'}
                className="h-9 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
              >
                <option value="">{isVi ? 'Mọi khoảng giá' : 'Any price'}</option>
                <option value="$">$ · {isVi ? 'Tiết kiệm' : 'Standard'}</option>
                <option value="$$">$$ · {isVi ? 'Trung cấp' : 'Mid-range'}</option>
                <option value="$$$">$$$ · {isVi ? 'Cao cấp' : 'Premium'}</option>
              </select>
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                aria-label={isVi ? 'Đánh giá' : 'Rating'}
                className="h-9 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded-md focus:outline-none focus:border-[#0B4F54]"
              >
                <option value="">{isVi ? 'Mọi đánh giá' : 'Any rating'}</option>
                <option value="4.5">4.5+</option>
                <option value="4.7">4.7+</option>
                <option value="4.9">4.9+</option>
              </select>
              <button
                type="button"
                onClick={() => setOnly24h((v) => !v)}
                className={`h-9 px-2.5 rounded-md border font-medium whitespace-nowrap cursor-pointer ${
                  only24h
                    ? 'bg-[#0B4F54] text-white border-[#0B4F54]'
                    : 'bg-[#F7FAFA] text-[#3E5163] border-[#D6E2E4] hover:border-[#0B4F54]'
                }`}
              >
                {isVi ? 'Mở cửa 24/7' : 'Open 24/7'}
              </button>
            </div>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5D6F80]">
            <button onClick={() => navigate('/map')} className="hover:text-[#0B4F54] font-medium cursor-pointer">
              {isVi ? 'Bản đồ nha khoa →' : 'Dental Map →'}
            </button>
            <button onClick={() => navigate('/services')} className="hover:text-[#0B4F54] font-medium cursor-pointer">
              {isVi ? 'Bảng giá dịch vụ →' : 'Service Pricing →'}
            </button>
            <button onClick={() => navigate('/promotions')} className="hover:text-[#0B4F54] font-medium cursor-pointer">
              {isVi ? 'Ưu đãi dự phòng →' : 'Preventive Offers →'}
            </button>
            <button onClick={() => navigate('/booking')} className="hover:text-[#0B4F54] font-medium cursor-pointer">
              {isVi ? 'Đặt lịch nhanh →' : 'Quick Booking →'}
            </button>
            <button onClick={() => navigate('/onboarding')} className="hover:text-[#0B4F54] font-medium cursor-pointer">
              {isVi ? 'Đăng nhập One ID →' : 'One ID Sign In →'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#D6E2E4] rounded-md overflow-hidden min-h-[260px]">
          <SafeImage
            src={IMG_HERO}
            alt="Phòng tiếp đón nha khoa hiện đại phong cách tối giản"
            fallbackLabel="Oris Dental Flagship (Demo)"
            className="w-full h-full object-cover min-h-[260px]"
          />
        </div>
      </section>

      {/* Full-width 4-column summary strip (explicitly below hero split) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
          <p className="text-xs text-[#5D6F80]">{tr('statOrgs')}</p>
          <p className="text-2xl font-semibold text-[#0F2233] mt-1 tabular-nums">{dataset.organizations.length}</p>
          <p className="text-xs text-[#5D6F80] mt-1">Chuỗi, phòng khám, bệnh viện & labo</p>
        </div>
        <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
          <p className="text-xs text-[#5D6F80]">{tr('statBranches')}</p>
          <p className="text-2xl font-semibold text-[#0F2233] mt-1 tabular-nums">{dataset.branches.length}</p>
          <p className="text-xs text-[#5D6F80] mt-1">Phân bố tại {cities.length} tỉnh thành Việt Nam</p>
        </div>
        <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
          <p className="text-xs text-[#5D6F80]">{tr('statDentists')}</p>
          <p className="text-2xl font-semibold text-[#0F2233] mt-1 tabular-nums">{dataset.practitioners.length}</p>
          <p className="text-xs text-[#5D6F80] mt-1">{dataset.services.length} nhóm dịch vụ minh bạch giá</p>
        </div>
        <div className="bg-white border border-[#D6E2E4] rounded-md p-4">
          <p className="text-xs text-[#5D6F80]">{tr('statPatients')}</p>
          <p className="text-2xl font-semibold text-[#0F2233] mt-1 tabular-nums">{patients.length}</p>
          <p className="text-xs text-[#5D6F80] mt-1">Liên thông {appointments.length.toLocaleString('vi-VN')} lịch hẹn & {invoices.length.toLocaleString('vi-VN')} hóa đơn</p>
        </div>
      </section>

      {/* 4 Unified Ecosystem Hubs (Preserving all 12 pillars) */}
      <section className="mb-12">
        <SectionHeading
          title={isVi ? 'Bốn trung tâm hợp nhất — Một tài khoản One ID' : 'Four Unified Hubs — One ID'}
          subtitle={
            isVi
              ? 'Toàn bộ 12 trụ cột nha khoa được tổ chức gọn trên một nền tảng duy nhất.'
              : 'All 12 dental pillars organized cleanly inside one unified platform.'
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ECOSYSTEM_HUBS.map((hub) => (
            <button
              key={hub.id}
              type="button"
              onClick={() => navigate(hub.primaryRoute)}
              className="bg-white border border-[#D6E2E4] rounded-md p-5 text-left hover:border-[#0B4F54] flex flex-col justify-between cursor-pointer"
            >
              <div>
                <h3 className="text-base font-semibold text-[#0F2233]">{hub.name}</h3>
                <p className="text-xs text-[#3E5163] mt-1.5 leading-relaxed">
                  {isVi ? hub.taglineVi : hub.taglineEn}
                </p>
              </div>
              <p className="text-[11px] text-[#5D6F80] mt-4 pt-3 border-t border-[#EFF7F6]">
                {hub.pillars.join(' · ')}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Verified Demo Clinics */}
      <section className="mb-12">
        <SectionHeading
          title={tr('featuredClinics')}
          subtitle="Hiển thị rõ nhãn xác minh mẫu và nội dung tài trợ theo nguyên tắc minh bạch."
          action={
            <Button variant="secondary" size="sm" onClick={() => navigate('/clinics')}>
              {tr('viewAll')} <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredClinics.map((clinic) => {
            const isFav = favorites.includes(clinic.id);
            return (
              <article
                key={clinic.id}
                className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden flex flex-col hover:border-[#0B4F54]"
              >
                <div className="aspect-[16/10] bg-[#EFF7F6] overflow-hidden">
                  <SafeImage
                    src={clinic.image}
                    alt={clinic.name}
                    className="w-full h-full object-cover"
                    fallbackLabel={clinic.name}
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-xs text-[#5D6F80]">
                    {clinic.city} · {clinic.district}
                    {clinic.verified && ` · ${tr('verifiedDemo')}`}
                    {clinic.sponsored && ` · ${tr('sponsored')}`}
                  </p>
                  <h3 className="text-base font-semibold text-[#0F2233] mt-1 leading-snug">{clinic.name}</h3>
                  <p className="text-xs text-[#5D6F80] mt-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{clinic.openingHours}</span>
                    <span>·</span>
                    <span className="tabular-nums">{clinic.rating} ({clinic.reviewCount})</span>
                  </p>
                  <p className="text-xs text-[#3E5163] mt-2">
                    {clinic.specialties.map((s) => specialtyLabel(s, locale)).join(' / ')}
                  </p>
                  <p className="text-xs font-medium text-[#117A54] mt-1.5 tabular-nums">
                    Còn {DentalAvailabilityService.getAvailableCount(appointments, clinic.id)} khung giờ trống hôm nay
                  </p>

                  <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#EFF7F6]">
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={() => navigate(`/booking?branchId=${clinic.id}`)}>
                        {tr('bookAppointment')}
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => openClinicDetail(clinic.id, clinic.slug)}>
                        {tr('viewDetail')}
                      </Button>
                    </div>
                    <button
                      onClick={() => toggleFavorite(clinic.id)}
                      className={`p-2 rounded-md border cursor-pointer ${
                        isFav ? 'text-[#B42318] border-[#B42318] bg-[#FEF3F2]' : 'text-[#5D6F80] border-[#D6E2E4] hover:border-[#0B4F54]'
                      }`}
                      aria-label={isFav ? tr('savedFavorite') : tr('saveFavorite')}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Saved & Recently Viewed Clinics (Consumer Continuity) */}
      {(savedClinics.length > 0 || recentClinics.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          {savedClinics.length > 0 && (
            <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#0F2233]">Phòng khám đã lưu ({favorites.length})</h2>
                <button onClick={() => navigate('/clinics')} className="text-xs font-medium text-[#0B4F54] hover:underline cursor-pointer">
                  Xem danh bạ →
                </button>
              </div>
              <div className="divide-y divide-[#EFF7F6] text-xs">
                {savedClinics.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-[#0F2233] truncate">{c.name}</p>
                      <p className="text-[#5D6F80]">{c.district}, {c.city} · {c.rating}/5</p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => openClinicDetail(c.id, c.slug)}>Mở</Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recentClinics.length > 0 && (
            <div className="bg-white border border-[#D6E2E4] rounded-md p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-[#0F2233]">Phòng khám đã xem gần đây</h2>
                <button
                  onClick={() => {
                    setRecentIds([]);
                    try { localStorage.removeItem('denhub_recent_clinics_v1'); } catch { /* ignore */ }
                  }}
                  className="text-xs text-[#5D6F80] hover:text-[#0F2233] cursor-pointer"
                >
                  Xóa lịch sử
                </button>
              </div>
              <div className="divide-y divide-[#EFF7F6] text-xs">
                {recentClinics.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-[#0F2233] truncate">{c.name}</p>
                      <p className="text-[#5D6F80]">{c.district}, {c.city} · {c.openingHours}</p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => openClinicDetail(c.id, c.slug)}>Xem lại</Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Transparent Indicative Pricing Table */}
      <section className="mb-12">
        <SectionHeading
          title={tr('packagesTitle')}
          subtitle="Giá tham khảo giúp người bệnh chủ động tài chính trước khi khám; chi phí chính thức do bác sĩ chỉ định sau thăm khám lâm sàng."
          action={
            <Button variant="secondary" size="sm" onClick={() => navigate('/services')}>
              {tr('viewAll')} <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          }
        />

        <div className="bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
          <table className="w-full text-sm min-w-[680px]">
            <thead>
              <tr className="border-b border-[#D6E2E4] bg-[#F7FAFA] text-left text-xs font-medium text-[#5D6F80]">
                <th className="py-3 px-4">Mã</th>
                <th className="py-3 px-4">Dịch vụ điều trị</th>
                <th className="py-3 px-4">Chuyên khoa</th>
                <th className="py-3 px-4 text-right">Thời lượng</th>
                <th className="py-3 px-4 text-right">Khoảng giá tham khảo</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {featuredServices.map((srv) => (
                <tr key={srv.id} className="hover:bg-[#F7FAFA]">
                  <td className="py-3 px-4 font-mono text-xs text-[#5D6F80]">{srv.code}</td>
                  <td className="py-3 px-4 font-medium text-[#0F2233]">
                    <button onClick={() => navigate(`/services/${srv.slug}`)} className="hover:text-[#0B4F54] cursor-pointer text-left">
                      {locale === 'vi' ? srv.nameVi : srv.nameEn}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-[#3E5163]">{specialtyLabel(srv.specialty, locale)}</td>
                  <td className="py-3 px-4 text-right text-[#3E5163] tabular-nums">{srv.durationMin} phút</td>
                  <td className="py-3 px-4 text-right font-mono text-xs font-medium text-[#0F2233] tabular-nums">
                    {formatVnd(srv.priceMinVnd, locale)} – {formatVnd(srv.priceMaxVnd, locale)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/booking?serviceId=${srv.id}`)}>
                      {tr('bookAppointment')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Emergency + Ecosystem Highlights */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
        <div className="lg:col-span-6 bg-white border border-[#D6E2E4] rounded-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#0F2233]">{tr('emergencyTitle')}</h2>
            <button onClick={() => navigate('/map?kind=emergency')} className="text-xs font-medium text-[#0B4F54] hover:underline cursor-pointer">
              Xem trên bản đồ →
            </button>
          </div>
          <div className="divide-y divide-[#EFF7F6]">
            {emergencyClinics.map((ec) => (
              <div key={ec.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#0F2233]">{ec.name}</p>
                  <p className="text-xs text-[#5D6F80] mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {ec.district}, {ec.city} · {ec.phone}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#B42318] shrink-0">24/7</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#EFF7F6] border border-[#D6E2E4] rounded-md p-5 flex flex-col justify-between">
            <div>
              <ShieldCheck className="w-5 h-5 text-[#0B4F54] mb-3" />
              <h3 className="text-base font-semibold text-[#0F2233]">{tr('familyCareTitle')}</h3>
              <p className="text-xs text-[#3E5163] mt-2 leading-relaxed">
                Quản lý hồ sơ răng miệng cho con nhỏ, vợ/chồng và cha mẹ với cơ chế ủy quyền truy cập minh bạch.
              </p>
            </div>
            <button onClick={() => navigate('/account')} className="mt-4 text-xs font-semibold text-[#0B4F54] text-left cursor-pointer hover:underline">
              Mở Patient 360 →
            </button>
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#0F2233]">{tr('tourismTitle')}</h3>
              <p className="text-xs text-[#3E5163] mt-2 leading-relaxed">
                Hỗ trợ khách quốc tế bằng 6 ngôn ngữ, lịch trình phục hình rõ thời gian và dự toán chi phí minh bạch.
              </p>
            </div>
            <button onClick={() => navigate('/clinics?tourism=1')} className="mt-4 text-xs font-semibold text-[#0B4F54] text-left cursor-pointer hover:underline">
              Xem phòng khám đón khách →
            </button>
          </div>

          <div className="bg-white border border-[#D6E2E4] rounded-md p-5 sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#0F2233]">{tr('insuranceTitle')}</h3>
              <p className="text-xs text-[#3E5163] mt-1">
                Kiểm tra phòng khám có hỗ trợ đối soát bảo hiểm và theo dõi trả góp theo từng giai đoạn điều trị. Không tự động duyệt bồi thường.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => navigate('/membership')}>
              Xem gói thành viên
            </Button>
          </div>

          <div className="bg-[#0B4F54] text-white border border-[#0B4F54] rounded-md p-5 sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Calculator className="w-5 h-5 shrink-0 mt-0.5 text-[#DCECE9]" />
              <div>
                <h3 className="text-base font-semibold">DENHUB Smart Tools (DT01–DT20)</h3>
                <p className="text-xs text-[#DCECE9] mt-1">
                  20 công cụ ước tính chi phí, nhật ký vệ sinh răng miệng, lập lịch tái khám, tính ROI ghế nha khoa & định giá Labo (phi chẩn đoán).
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/tools')}
              className="px-3.5 py-2 text-xs font-semibold bg-white text-[#0B4F54] rounded-md hover:bg-[#EFF7F6] cursor-pointer whitespace-nowrap shrink-0"
            >
              Mở bộ công cụ →
            </button>
          </div>
        </div>
      </section>

      {/* Journal & Ecosystem Visual Preview */}
      <section className="mb-12">
        <SectionHeading
          title={tr('journalTitle')}
          action={
            <Button variant="secondary" size="sm" onClick={() => navigate('/journal')}>
              {tr('viewAll')}
            </Button>
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {dataset.articles.map((art, i) => (
            <article key={art.id} className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
              <div className="aspect-[16/9] bg-[#EFF7F6] overflow-hidden">
                <SafeImage src={i === 0 ? IMG_DENTIST : i === 1 ? IMG_SUITE : IMG_LAB} alt={art.titleVi} className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <p className="text-xs text-[#5D6F80]">{art.category} · {art.readMin} phút đọc · {art.publishedAt}</p>
                <h3 className="text-sm font-semibold text-[#0F2233] mt-1.5 leading-snug">
                  {locale === 'vi' ? art.titleVi : art.titleEn}
                </h3>
                <p className="text-xs text-[#3E5163] mt-2 leading-relaxed">
                  {locale === 'vi' ? art.summaryVi : art.summaryEn}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section>
        <SectionHeading title={tr('faqTitle')} />
        <div className="bg-white border border-[#D6E2E4] rounded-md divide-y divide-[#D6E2E4]">
          {dynamicFaqs.map((faq, i) => {
            const expanded = openFaq === i;
            return (
              <div key={i}>
                <button
                  onClick={() => setOpenFaq(expanded ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[#0F2233] hover:bg-[#F7FAFA] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#5D6F80] shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {expanded && <div className="px-5 pb-4 text-sm text-[#3E5163] leading-relaxed">{faq.a}</div>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
