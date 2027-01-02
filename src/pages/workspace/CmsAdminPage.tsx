import React, { useEffect, useState } from 'react';
import { FileText, Plus, Tag, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useDenhub } from '../../services/store';
import { insertSupabaseRow, querySupabaseTable } from '../../services/supabaseDataClient';
import { Button, SectionHeading } from '../../components/ui/Primitives';

interface CmsItem {
  id: string;
  slug: string;
  contentType: 'article' | 'banner' | 'faq' | 'announcement';
  locale: 'vi' | 'en';
  title: string;
  summary: string;
  status: 'draft' | 'published' | 'archived';
  updatedAt: string;
}

interface PromoItem {
  id: string;
  code: string;
  titleVi: string;
  titleEn: string;
  discountLabel: string;
  validUntil: string;
  preventiveOnly: boolean;
  active: boolean;
}

const DEMO_CMS: CmsItem[] = [
  { id: 'cms-01', slug: 'preventive-checkup-guide', contentType: 'article', locale: 'vi', title: 'Hướng dẫn khám răng định kỳ 6 tháng', summary: 'Nội dung dự phòng minh họa.', status: 'published', updatedAt: '2026-12-28' },
  { id: 'cms-02', slug: 'home-banner-smart-map', contentType: 'banner', locale: 'en', title: 'Find Verified Clinics on Smart Map', summary: 'OpenFreeMap & OSM powered discovery.', status: 'published', updatedAt: '2026-12-29' },
  { id: 'cms-03', slug: 'intake-lock-notice', contentType: 'announcement', locale: 'vi', title: 'Thông báo khóa tiếp nhận hồ sơ thật', summary: 'Chờ hoàn tất kiểm tra bảo mật & pháp lý.', status: 'draft', updatedAt: '2027-01-01' },
];

const DEMO_PROMOS: PromoItem[] = [
  { id: 'pr-01', code: 'PREVENT2027', titleVi: 'Khám & lấy cao răng dự phòng gia đình', titleEn: 'Family Preventive Checkup Offer', discountLabel: 'Gói tư vấn', validUntil: '2027-06-30', preventiveOnly: true, active: true },
  { id: 'pr-02', code: 'PEDICARE15', titleVi: 'Giảm 15% bôi vecni Fluor phòng sâu răng trẻ em', titleEn: '15% Off Pediatric Fluoride Varnish', discountLabel: '15%', validUntil: '2027-03-31', preventiveOnly: true, active: true },
];

export const CmsAdminPage: React.FC = () => {
  const { envMode, locale, activeAccount, pushToast } = useDenhub();
  const isVi = locale === 'vi';
  const canManage = ['platform_admin', 'super_admin', 'clinic_owner', 'clinic_manager', 'chain_admin'].includes(activeAccount.activeRole);

  const [tab, setTab] = useState<'content' | 'promotions'>('content');
  const [items, setItems] = useState<CmsItem[]>(envMode === 'DEMO' ? DEMO_CMS : []);
  const [promos, setPromos] = useState<PromoItem[]>(envMode === 'DEMO' ? DEMO_PROMOS : []);
  const [liveError, setLiveError] = useState('');

  // New CMS content form
  const [title, setTitle] = useState('');
  const [contentType, setContentType] = useState<CmsItem['contentType']>('article');
  const [summary, setSummary] = useState('');

  // New promo form
  const [promoCode, setPromoCode] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoUntil, setPromoUntil] = useState('2027-06-30');

  useEffect(() => {
    if (envMode !== 'PRODUCTION') {
      setLiveError('');
      setItems(DEMO_CMS);
      setPromos(DEMO_PROMOS);
      return;
    }
    let cancelled = false;
    setItems([]);
    setPromos([]);
    (async () => {
      const [cRes, pRes] = await Promise.all([
        querySupabaseTable<Record<string, unknown>>('cms_contents', 'select=id,slug,content_type,locale,title,summary,status,updated_at&order=updated_at.desc&limit=50'),
        querySupabaseTable<Record<string, unknown>>('promotions', 'select=id,code,title_vi,title_en,discount_value,valid_until,preventive_only,active&order=created_at.desc&limit=50'),
      ]);
      if (cancelled) return;
      if (!cRes.ok || !pRes.ok) {
        setLiveError(cRes.error || pRes.error || (isVi ? 'Không thể tải CMS từ Supabase.' : 'Unable to load CMS from Supabase.'));
        return;
      }
      setLiveError('');
      setItems(
        (cRes.data || []).map((r) => ({
          id: String(r.id),
          slug: String(r.slug),
          contentType: (r.content_type as CmsItem['contentType']) || 'article',
          locale: r.locale === 'en' ? 'en' : 'vi',
          title: String(r.title),
          summary: String(r.summary || ''),
          status: (r.status as CmsItem['status']) || 'draft',
          updatedAt: String(r.updated_at || '').slice(0, 10),
        })),
      );
      setPromos(
        (pRes.data || []).map((r) => ({
          id: String(r.id),
          code: String(r.code),
          titleVi: String(r.title_vi),
          titleEn: String(r.title_en),
          discountLabel: String(r.discount_value ?? '0'),
          validUntil: String(r.valid_until || '').slice(0, 10) || '—',
          preventiveOnly: Boolean(r.preventive_only),
          active: Boolean(r.active),
        })),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [envMode, isVi]);

  const handleAddContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || title.trim().length < 3) return;
    const slug = `${contentType}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-${Date.now().toString().slice(-4)}`;
    if (envMode === 'PRODUCTION') {
      const res = await insertSupabaseRow('cms_contents', {
        slug,
        content_type: contentType,
        locale: isVi ? 'vi' : 'en',
        title: title.trim(),
        summary: summary.trim(),
        status: 'draft',
      });
      if (!res.ok) {
        setLiveError(res.error || 'Error saving content');
        return;
      }
      pushToast(isVi ? 'Đã lưu bản nháp vào Supabase cms_contents.' : 'Saved draft to Supabase cms_contents.', 'ok');
    } else {
      setItems((prev) => [
        {
          id: `cms-${Date.now()}`,
          slug,
          contentType,
          locale: isVi ? 'vi' : 'en',
          title: title.trim(),
          summary: summary.trim(),
          status: 'draft',
          updatedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
      pushToast(isVi ? 'Đã tạo bản nháp nội dung (DEMO).' : 'Created draft content (DEMO).', 'info');
    }
    setTitle('');
    setSummary('');
  };

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!canManage || code.length < 3 || promoTitle.trim().length < 3) return;
    if (envMode === 'PRODUCTION') {
      const res = await insertSupabaseRow('promotions', {
        code,
        title_vi: promoTitle.trim(),
        title_en: promoTitle.trim(),
        discount_type: 'consult_bundle',
        discount_value: 0,
        valid_until: promoUntil,
        preventive_only: true,
        active: false,
      });
      if (!res.ok) {
        setLiveError(res.error || 'Error saving promotion');
        return;
      }
      pushToast(isVi ? 'Đã tạo chương trình ưu đãi ở trạng thái chờ duyệt trên Supabase.' : 'Created pending promotion in Supabase.', 'ok');
    } else {
      setPromos((prev) => [
        {
          id: `pr-${Date.now()}`,
          code,
          titleVi: promoTitle.trim(),
          titleEn: promoTitle.trim(),
          discountLabel: isVi ? 'Dự phòng' : 'Preventive',
          validUntil: promoUntil,
          preventiveOnly: true,
          active: true,
        },
        ...prev,
      ]);
      pushToast(isVi ? 'Đã thêm mã ưu đãi chăm sóc dự phòng (DEMO).' : 'Added preventive promotion (DEMO).', 'info');
    }
    setPromoCode('');
    setPromoTitle('');
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title={isVi ? 'CMS Nội dung & Chương trình ưu đãi' : 'Content CMS & Promotions'}
        subtitle={
          isVi
            ? 'Quản lý bài viết, banner, thông báo và ưu đãi dự phòng. Trong PRODUCTION, hệ thống truy vấn trực tiếp Supabase và không tự chuyển sang Demo.'
            : 'Manage articles, banners, notices, and preventive offers. In PRODUCTION mode, reads/writes target Supabase directly with zero Demo fallback.'
        }
      />

      {liveError && (
        <div className="flex items-start gap-2.5 p-3.5 text-xs bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] rounded-md">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{liveError}</span>
        </div>
      )}

      <div className="flex items-center gap-1 p-1 bg-[#EFF7F6] rounded-md w-fit">
        <button
          type="button"
          onClick={() => setTab('content')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
            tab === 'content' ? 'bg-white text-[#0B4F54] shadow-sm' : 'text-[#3E5163]'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{isVi ? 'Nội dung CMS' : 'CMS Contents'}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('promotions')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
            tab === 'promotions' ? 'bg-white text-[#0B4F54] shadow-sm' : 'text-[#3E5163]'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>{isVi ? 'Ưu đãi & Voucher' : 'Promotions & Vouchers'}</span>
        </button>
      </div>

      {tab === 'content' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={handleAddContent} className="lg:col-span-4 bg-white border border-[#D6E2E4] rounded-md p-4 space-y-3 text-xs">
            <h2 className="text-sm font-semibold text-[#0F2233]">{isVi ? 'Tạo nội dung mới' : 'New CMS Entry'}</h2>
            <div>
              <label className="block text-[#3E5163] mb-1">{isVi ? 'Loại nội dung' : 'Content type'}</label>
              <select value={contentType} onChange={(e) => setContentType(e.target.value as CmsItem['contentType'])} className="w-full h-9 px-2.5 border border-[#D6E2E4] rounded-md bg-[#F7FAFA]">
                <option value="article">{isVi ? 'Bài viết kiến thức' : 'Article'}</option>
                <option value="banner">{isVi ? 'Banner trang chủ' : 'Homepage banner'}</option>
                <option value="faq">FAQ</option>
                <option value="announcement">{isVi ? 'Thông báo' : 'Announcement'}</option>
              </select>
            </div>
            <div>
              <label className="block text-[#3E5163] mb-1">{isVi ? 'Tiêu đề' : 'Title'}</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md bg-[#F7FAFA]" />
            </div>
            <div>
              <label className="block text-[#3E5163] mb-1">{isVi ? 'Tóm tắt' : 'Summary'}</label>
              <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={3} className="w-full p-2.5 border border-[#D6E2E4] rounded-md bg-[#F7FAFA]" />
            </div>
            <Button type="submit" size="sm" className="w-full" disabled={!canManage}>
              <Plus className="w-3.5 h-3.5" /> {isVi ? 'Lưu bản nháp' : 'Save Draft'}
            </Button>
          </form>

          <div className="lg:col-span-8 bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
            <table className="w-full text-xs min-w-[560px]">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2.5 px-4">{isVi ? 'Tiêu đề' : 'Title'}</th>
                  <th className="py-2.5 px-4">{isVi ? 'Loại' : 'Type'}</th>
                  <th className="py-2.5 px-4">{isVi ? 'Ngôn ngữ' : 'Locale'}</th>
                  <th className="py-2.5 px-4">{isVi ? 'Trạng thái' : 'Status'}</th>
                  <th className="py-2.5 px-4 text-right">{isVi ? 'Cập nhật' : 'Updated'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#5D6F80]">
                      {isVi ? 'Chưa có bản ghi CMS.' : 'No CMS records loaded.'}
                    </td>
                  </tr>
                ) : (
                  items.map((it) => (
                    <tr key={it.id}>
                      <td className="py-2.5 px-4 font-medium text-[#0F2233]">
                        <div>{it.title}</div>
                        <div className="text-[11px] font-normal text-[#5D6F80]">{it.summary}</div>
                      </td>
                      <td className="py-2.5 px-4 text-[#3E5163]">{it.contentType}</td>
                      <td className="py-2.5 px-4 font-mono text-[#3E5163]">{it.locale.toUpperCase()}</td>
                      <td className="py-2.5 px-4 text-[#0B4F54] font-medium">{it.status}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#5D6F80]">{it.updatedAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form onSubmit={handleAddPromo} className="lg:col-span-4 bg-white border border-[#D6E2E4] rounded-md p-4 space-y-3 text-xs">
            <h2 className="text-sm font-semibold text-[#0F2233]">{isVi ? 'Thêm mã ưu đãi dự phòng' : 'New Preventive Offer'}</h2>
            <div>
              <label className="block text-[#3E5163] mb-1">{isVi ? 'Mã ưu đãi' : 'Code'}</label>
              <input value={promoCode} onChange={(e) => setPromoCode(e.target.value)} required placeholder="PREVENT2027" className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md bg-[#F7FAFA] font-mono" />
            </div>
            <div>
              <label className="block text-[#3E5163] mb-1">{isVi ? 'Tên chương trình' : 'Offer title'}</label>
              <input value={promoTitle} onChange={(e) => setPromoTitle(e.target.value)} required className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md bg-[#F7FAFA]" />
            </div>
            <div>
              <label className="block text-[#3E5163] mb-1">{isVi ? 'Hạn áp dụng' : 'Valid until'}</label>
              <input type="date" value={promoUntil} onChange={(e) => setPromoUntil(e.target.value)} className="w-full h-9 px-3 border border-[#D6E2E4] rounded-md bg-[#F7FAFA]" />
            </div>
            <p className="text-[11px] text-[#5D6F80] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#117A54] shrink-0" />
              {isVi ? 'Chỉ áp dụng cho dịch vụ dự phòng minh bạch.' : 'Restricted to transparent preventive care.'}
            </p>
            <Button type="submit" size="sm" className="w-full" disabled={!canManage}>
              <Plus className="w-3.5 h-3.5" /> {isVi ? 'Tạo ưu đãi' : 'Create Offer'}
            </Button>
          </form>

          <div className="lg:col-span-8 bg-white border border-[#D6E2E4] rounded-md overflow-x-auto">
            <table className="w-full text-xs min-w-[560px]">
              <thead>
                <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                  <th className="py-2.5 px-4">{isVi ? 'Mã' : 'Code'}</th>
                  <th className="py-2.5 px-4">{isVi ? 'Chương trình' : 'Title'}</th>
                  <th className="py-2.5 px-4">{isVi ? 'Mức ưu đãi' : 'Benefit'}</th>
                  <th className="py-2.5 px-4">{isVi ? 'Hạn dùng' : 'Valid until'}</th>
                  <th className="py-2.5 px-4 text-right">{isVi ? 'Trạng thái' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF7F6]">
                {promos.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#5D6F80]">
                      {isVi ? 'Chưa có chương trình ưu đãi.' : 'No promotions loaded.'}
                    </td>
                  </tr>
                ) : (
                  promos.map((pr) => (
                    <tr key={pr.id}>
                      <td className="py-2.5 px-4 font-mono font-semibold text-[#0B4F54]">{pr.code}</td>
                      <td className="py-2.5 px-4 text-[#0F2233]">{isVi ? pr.titleVi : pr.titleEn}</td>
                      <td className="py-2.5 px-4 text-[#3E5163] tabular-nums">{pr.discountLabel}</td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-[#5D6F80]">{pr.validUntil}</td>
                      <td className="py-2.5 px-4 text-right font-medium text-[#117A54]">
                        {pr.active ? (isVi ? 'Đang chạy' : 'Active') : (isVi ? 'Chờ duyệt' : 'Pending')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
