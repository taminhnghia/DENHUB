import React, { useMemo, useState } from 'react';
import { Calculator, ArrowRight, Info, Plus, Trash2, Sparkles, Building2, Stethoscope } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import { Button, SafeImage, SectionHeading, StatCell } from '../../components/ui/Primitives';

type ToolGroup = 'consumer' | 'clinical' | 'business';

interface ToolMeta {
  code: string;
  id: string;
  group: ToolGroup;
  title: string;
  subtitle: string;
  clinicalOnly?: boolean;
}

const TOOL_CATALOG: ToolMeta[] = [
  { code: 'DT01', id: 'dt01', group: 'consumer', title: 'Dự toán chi phí điều trị', subtitle: 'Chọn nhiều dịch vụ để ước tính khoảng chi phí tham khảo' },
  { code: 'DT02', id: 'dt02', group: 'consumer', title: 'So sánh dịch vụ nha khoa', subtitle: 'So sánh thời lượng, bảo hành và khoảng giá giữa 2 dịch vụ' },
  { code: 'DT03', id: 'dt03', group: 'consumer', title: 'Kế hoạch trả góp chỉnh nha', subtitle: 'Tính khoản trả trước và mức đóng dự kiến hàng tháng' },
  { code: 'DT04', id: 'dt04', group: 'consumer', title: 'Lịch chăm sóc gia đình', subtitle: 'Tổng hợp lịch hẹn sắp tới từ hồ sơ mẫu' },
  { code: 'DT05', id: 'dt05', group: 'consumer', title: 'Nhật ký chăm sóc cá nhân', subtitle: 'Ghi chú thói quen chải răng, chỉ nha khoa cục bộ' },
  { code: 'DT06', id: 'dt06', group: 'consumer', title: 'Theo dõi mọc răng trẻ em', subtitle: 'Mốc tham khảo răng sữa theo tháng tuổi (phi chẩn đoán)' },
  { code: 'DT07', id: 'dt07', group: 'consumer', title: 'Tiến độ chỉnh nha', subtitle: 'Theo dõi khay hiện tại và lịch tái khám từ ca mẫu' },
  { code: 'DT08', id: 'dt08', group: 'consumer', title: 'Tra cứu bảo hành nha khoa', subtitle: 'Xem thời hạn bảo hành trụ Implant và mão sứ Labo mẫu' },
  { code: 'DT09', id: 'dt09', group: 'consumer', title: 'Hồ sơ nụ cười cá nhân', subtitle: 'Lưu mong muốn thẩm mỹ cá nhân trước buổi tư vấn' },
  { code: 'DT10', id: 'dt10', group: 'clinical', title: 'Sơ đồ răng tương tác FDI', subtitle: 'Mở nhanh biểu đồ răng vĩnh viễn, sữa và hỗn hợp', clinicalOnly: true },
  { code: 'DT11', id: 'dt11', group: 'clinical', title: 'Biểu đồ nha chu (Perio)', subtitle: 'Mở giao diện nhập độ sâu túi nướu & chảy máu', clinicalOnly: true },
  { code: 'DT12', id: 'dt12', group: 'clinical', title: 'So sánh ảnh trước / sau', subtitle: 'Thanh trượt trực quan phục vụ tư vấn minh họa' },
  { code: 'DT13', id: 'dt13', group: 'clinical', title: 'Lập kế hoạch trực quan', subtitle: 'Tóm tắt từng giai đoạn và chi phí dự toán từ hồ sơ mẫu', clinicalOnly: true },
  { code: 'DT14', id: 'dt14', group: 'business', title: 'Máy tính giá vốn dịch vụ', subtitle: 'Ước tính chi phí vật tư, labo, nhân công và lợi nhuận gộp' },
  { code: 'DT15', id: 'dt15', group: 'business', title: 'Điểm hòa vốn phòng khám', subtitle: 'Số lượt khám tối thiểu mỗi tháng để bù chi phí cố định' },
  { code: 'DT16', id: 'dt16', group: 'business', title: 'Công suất ghế nha khoa', subtitle: 'Đo tỷ lệ sử dụng ghế máy dựa trên lịch đặt' },
  { code: 'DT17', id: 'dt17', group: 'business', title: 'Dự toán mở phòng khám', subtitle: 'Ước tính ngân sách đầu tư ban đầu theo số ghế máy' },
  { code: 'DT18', id: 'dt18', group: 'business', title: 'Dự báo nhu cầu vật tư', subtitle: 'Đề xuất số lượng đặt hàng (PO) từ tồn kho thực tế mẫu' },
  { code: 'DT19', id: 'dt19', group: 'business', title: 'Công suất xưởng Labo', subtitle: 'Phân bổ khối lượng đơn Labo theo công đoạn hiện có' },
  { code: 'DT20', id: 'dt20', group: 'business', title: 'Phân tích cơ hội địa lý', subtitle: 'Mật độ chi nhánh công khai theo tỉnh/thành trên dữ liệu mẫu' },
];

const TOOTH_MILESTONES = [
  { age: '6 – 10 tháng', teeth: 'Răng cửa giữa hàm dưới (71, 81)' },
  { age: '8 – 12 tháng', teeth: 'Răng cửa giữa hàm trên (51, 61)' },
  { age: '9 – 16 tháng', teeth: 'Răng cửa bên trên & dưới (52, 62, 72, 82)' },
  { age: '13 – 19 tháng', teeth: 'Răng hàm sữa thứ nhất (54, 64, 74, 84)' },
  { age: '16 – 23 tháng', teeth: 'Răng nanh sữa (53, 63, 73, 83)' },
  { age: '23 – 33 tháng', teeth: 'Răng hàm sữa thứ hai (55, 65, 75, 85)' },
];

const JOURNAL_KEY = 'denhub_dt05_journal_v1';

export const SmartToolsPage: React.FC = () => {
  const { dataset, appointments, inventoryLots, labOrders, treatmentPlans, locale, navigate, activeAccount } = useDenhub();
  const [group, setGroup] = useState<'all' | ToolGroup>('all');
  const [activeId, setActiveId] = useState<string>('dt01');

  // DT01 Budget Estimator
  const [budgetItems, setBudgetItems] = useState<{ serviceId: string; qty: number }[]>([
    { serviceId: dataset.services[0]?.id || 'srv-01', qty: 1 },
    { serviceId: dataset.services[1]?.id || 'srv-02', qty: 1 },
  ]);

  // DT02 Comparison
  const [cmpA, setCmpA] = useState(dataset.services[0]?.id || 'srv-01');
  const [cmpB, setCmpB] = useState(dataset.services[5]?.id || 'srv-06');

  // DT03 Ortho Payment Planner
  const [orthoTotal, setOrthoTotal] = useState(38000000);
  const [orthoDownPct, setOrthoDownPct] = useState(30);
  const [orthoMonths, setOrthoMonths] = useState(18);

  // DT05 Care Journal
  const [journalInput, setJournalInput] = useState('');
  const [journalEntries, setJournalEntries] = useState<{ id: string; date: string; text: string }[]>(() => {
    try {
      const raw = localStorage.getItem(JOURNAL_KEY);
      return raw ? JSON.parse(raw) : [{ id: 'j-1', date: '2026-12-26', text: 'Chải răng 2 lần/ngày bằng kem đánh răng chứa fluor, dùng chỉ nha khoa buổi tối.' }];
    } catch {
      return [];
    }
  });

  // DT09 Smile Portfolio
  const [smileGoal, setSmileGoal] = useState('Ưu tiên cải thiện màu sắc tự nhiên và đều răng cửa, giữ bảo tồn men răng tối đa.');

  // DT12 Before/After
  const [slider, setSlider] = useState(50);

  // DT14 Service Cost
  const [srvPrice, setSrvPrice] = useState(4500000);
  const [srvMat, setSrvMat] = useState(650000);
  const [srvLab, setSrvLab] = useState(1400000);
  const [srvLabor, setSrvLabor] = useState(800000);

  // DT15 Break-even
  const [fixedCost, setFixedCost] = useState(180000000);
  const [avgTicket, setAvgTicket] = useState(1500000);
  const [varCostPct, setVarCostPct] = useState(35);

  // DT16 Chair Utilization
  const [chairsCount, setChairsCount] = useState(4);
  const [openHours, setOpenHours] = useState(9);
  const [daysMonth, setDaysMonth] = useState(26);
  const [bookedHours, setBookedHours] = useState(620);

  // DT17 Startup Budget
  const [startChairs, setStartChairs] = useState(3);
  const [chairUnitCost, setChairUnitCost] = useState(160000000);
  const [fitoutCost, setFitoutCost] = useState(450000000);
  const [xrayCost, setXrayCost] = useState(380000000);
  const [workingCap, setWorkingCap] = useState(300000000);

  // DT19 Lab Capacity
  const [dailyLabCap, setDailyLabCap] = useState(12);

  const visibleTools = TOOL_CATALOG.filter((t) => group === 'all' || t.group === group);
  const activeTool = TOOL_CATALOG.find((t) => t.id === activeId) || TOOL_CATALOG[0];

  const isClinicalUser = !['guest', 'patient', 'family_manager'].includes(activeAccount.activeRole);

  // Derived calculations
  const budgetTotals = useMemo(() => {
    return budgetItems.reduce(
      (acc, it) => {
        const s = dataset.services.find((x) => x.id === it.serviceId);
        if (!s) return acc;
        return {
          min: acc.min + s.priceMinVnd * it.qty,
          max: acc.max + s.priceMaxVnd * it.qty,
          dur: acc.dur + s.durationMin * it.qty,
        };
      },
      { min: 0, max: 0, dur: 0 },
    );
  }, [budgetItems, dataset.services]);

  const cityStats = useMemo(() => {
    const map = new Map<string, { city: string; branches: number; chairs: number; open24h: number }>();
    for (const b of dataset.branches) {
      const cur = map.get(b.city) || { city: b.city, branches: 0, chairs: 0, open24h: 0 };
      cur.branches += 1;
      cur.chairs += b.chairCount;
      if (b.open24h) cur.open24h += 1;
      map.set(b.city, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.branches - a.branches);
  }, [dataset.branches]);

  const addJournal = () => {
    if (!journalInput.trim()) return;
    const next = [{ id: `j-${Date.now()}`, date: new Date().toISOString().slice(0, 10), text: journalInput.trim() }, ...journalEntries];
    setJournalEntries(next);
    setJournalInput('');
    try {
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
    } catch {
      // safe ignore
    }
  };

  const orthoDown = Math.round((orthoTotal * orthoDownPct) / 100);
  const orthoMonthly = Math.round((orthoTotal - orthoDown) / Math.max(1, orthoMonths));
  const contribPerVisit = Math.max(1, avgTicket * (1 - varCostPct / 100));
  const breakEvenVisits = Math.ceil(fixedCost / contribPerVisit);
  const availChairHours = Math.max(1, chairsCount * openHours * daysMonth);
  const chairUtilPct = Math.min(100, Math.round((bookedHours / availChairHours) * 100));
  const srvCostTotal = srvMat + srvLab + srvLabor;
  const srvMargin = srvPrice - srvCostTotal;
  const startupTotal = startChairs * chairUnitCost + fitoutCost + xrayCost + workingCap;
  const daysToClearLab = (labOrders.length / Math.max(1, dailyLabCap)).toFixed(1);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <SectionHeading
        title="DENHUB Smart Tools (DT01–DT20)"
        subtitle="20 công cụ tính toán, theo dõi và lập kế hoạch nha khoa phi chẩn đoán. Mọi ước tính đều hiển thị rõ giả định và không thay thế tư vấn bác sĩ."
        action={
          <Button size="sm" onClick={() => navigate('/booking')}>Đặt lịch tư vấn</Button>
        }
      />

      <div className="bg-[#EFF7F6] border border-[#D6E2E4] rounded-md px-4 py-2.5 text-xs text-[#3E5163] flex items-center gap-2">
        <Info className="w-4 h-4 text-[#0B4F54] shrink-0" />
        <span>Toàn bộ kết quả dự toán chỉ mang tính chất tham khảo trên dữ liệu mẫu. Không tự động chẩn đoán hoặc kê đơn điều trị.</span>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#D6E2E4] pb-3">
        {([
          ['all', 'Tất cả (20 công cụ)'],
          ['consumer', 'Khách hàng & Gia đình (DT01–09)'],
          ['clinical', 'Lâm sàng & Minh họa (DT10–13)'],
          ['business', 'Quản trị & Vận hành (DT14–20)'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setGroup(id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              group === id ? 'bg-[#0B4F54] text-white' : 'bg-white border border-[#D6E2E4] text-[#3E5163] hover:bg-[#EFF7F6]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Tool Selector List */}
        <aside className="lg:col-span-4 bg-white border border-[#D6E2E4] rounded-md overflow-hidden max-h-[680px] overflow-y-auto divide-y divide-[#EFF7F6]">
          {visibleTools.map((tl) => {
            const active = tl.id === activeId;
            return (
              <button
                key={tl.id}
                onClick={() => setActiveId(tl.id)}
                className={`w-full text-left px-4 py-3 flex items-start gap-3 cursor-pointer ${
                  active ? 'bg-[#EFF7F6] border-l-4 border-l-[#0B4F54]' : 'hover:bg-[#F7FAFA]'
                }`}
              >
                <span className="font-mono text-[11px] font-semibold text-[#0B4F54] shrink-0 mt-0.5">{tl.code}</span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0F2233] truncate">{tl.title}</p>
                  <p className="text-[11px] text-[#5D6F80] mt-0.5 line-clamp-2">{tl.subtitle}</p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Tool Panel */}
        <div className="lg:col-span-8 bg-white border border-[#D6E2E4] rounded-md p-5 sm:p-6 space-y-5 min-h-[420px]">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#EFF7F6]">
            <div>
              <p className="text-xs font-mono text-[#0B4F54] flex items-center gap-1.5">
                {activeTool.group === 'consumer' ? <Sparkles className="w-3.5 h-3.5" /> : activeTool.group === 'clinical' ? <Stethoscope className="w-3.5 h-3.5" /> : <Building2 className="w-3.5 h-3.5" />}
                {activeTool.code} · {activeTool.group === 'consumer' ? 'Khách hàng' : activeTool.group === 'clinical' ? 'Lâm sàng' : 'Quản trị'}
              </p>
              <h2 className="text-lg font-semibold text-[#0F2233] mt-0.5">{activeTool.title}</h2>
              <p className="text-xs text-[#5D6F80] mt-1">{activeTool.subtitle}</p>
            </div>
          </div>

          {activeId === 'dt01' && (
            <div className="space-y-4 text-xs">
              {budgetItems.map((it, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <select
                    value={it.serviceId}
                    onChange={(e) => setBudgetItems((prev) => prev.map((x, i) => (i === idx ? { ...x, serviceId: e.target.value } : x)))}
                    className="col-span-8 h-9 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded"
                  >
                    {dataset.services.map((s) => (
                      <option key={s.id} value={s.id}>{s.nameVi} ({formatVnd(s.priceMinVnd, locale)}–{formatVnd(s.priceMaxVnd, locale)})</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={32}
                    value={it.qty}
                    onChange={(e) => setBudgetItems((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: Math.max(1, Number(e.target.value)) } : x)))}
                    className="col-span-3 h-9 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded font-mono text-center"
                  />
                  <button onClick={() => setBudgetItems((prev) => prev.filter((_, i) => i !== idx))} className="col-span-1 flex justify-center text-[#B42318] cursor-pointer" aria-label="Xóa">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <Button size="sm" variant="secondary" onClick={() => setBudgetItems((prev) => [...prev, { serviceId: dataset.services[0].id, qty: 1 }])}>
                <Plus className="w-3.5 h-3.5" /> Thêm dịch vụ
              </Button>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <StatCell label="Dự toán tối thiểu" value={formatVnd(budgetTotals.min, locale)} note="Chưa gồm phát sinh lâm sàng" />
                <StatCell label="Dự toán tối đa" value={formatVnd(budgetTotals.max, locale)} note="Tham khảo theo bảng giá" />
                <StatCell label="Tổng thời lượng dự kiến" value={`${budgetTotals.dur} phút`} note="Phân bổ theo số buổi khám" />
              </div>
            </div>
          )}

          {activeId === 'dt02' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select value={cmpA} onChange={(e) => setCmpA(e.target.value)} className="h-9 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
                  {dataset.services.map((s) => <option key={s.id} value={s.id}>{s.nameVi}</option>)}
                </select>
                <select value={cmpB} onChange={(e) => setCmpB(e.target.value)} className="h-9 px-2 bg-[#F7FAFA] border border-[#D6E2E4] rounded">
                  {dataset.services.map((s) => <option key={s.id} value={s.id}>{s.nameVi}</option>)}
                </select>
              </div>
              {(() => {
                const a = dataset.services.find((s) => s.id === cmpA);
                const b = dataset.services.find((s) => s.id === cmpB);
                if (!a || !b) return null;
                return (
                  <table className="w-full border border-[#D6E2E4]">
                    <thead>
                      <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left">
                        <th className="p-3">Tiêu chí</th>
                        <th className="p-3">{a.nameVi}</th>
                        <th className="p-3">{b.nameVi}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFF7F6]">
                      <tr><td className="p-3 text-[#5D6F80]">Chuyên khoa</td><td className="p-3">{a.specialty}</td><td className="p-3">{b.specialty}</td></tr>
                      <tr><td className="p-3 text-[#5D6F80]">Thời lượng</td><td className="p-3 font-mono">{a.durationMin} phút</td><td className="p-3 font-mono">{b.durationMin} phút</td></tr>
                      <tr><td className="p-3 text-[#5D6F80]">Khoảng giá</td><td className="p-3 font-mono">{formatVnd(a.priceMinVnd, locale)}–{formatVnd(a.priceMaxVnd, locale)}</td><td className="p-3 font-mono">{formatVnd(b.priceMinVnd, locale)}–{formatVnd(b.priceMaxVnd, locale)}</td></tr>
                      <tr><td className="p-3 text-[#5D6F80]">Bảo hành mẫu</td><td className="p-3 font-mono">{a.warrantyMonths} tháng</td><td className="p-3 font-mono">{b.warrantyMonths} tháng</td></tr>
                    </tbody>
                  </table>
                );
              })()}
            </div>
          )}

          {activeId === 'dt03' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">Tổng chi phí (VNĐ)<input type="number" step={1000000} value={orthoTotal} onChange={(e) => setOrthoTotal(Math.max(0, Number(e.target.value)))} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Trả trước (%)<input type="number" min={0} max={90} value={orthoDownPct} onChange={(e) => setOrthoDownPct(Math.min(90, Math.max(0, Number(e.target.value))))} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Số tháng góp<input type="number" min={3} max={36} value={orthoMonths} onChange={(e) => setOrthoMonths(Math.min(36, Math.max(3, Number(e.target.value))))} className="mt-1 w-full h-9 px-3 border border-[#D6E2E4] rounded font-mono" /></label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatCell label="Trả trước ban đầu" value={formatVnd(orthoDown, locale)} note={`${orthoDownPct}% tổng chi phí`} />
                <StatCell label="Góp dự kiến / tháng" value={formatVnd(orthoMonthly, locale)} note={`Giả định 0% lãi suất trong ${orthoMonths} tháng`} />
                <StatCell label="Phần còn lại chia kỳ" value={formatVnd(orthoTotal - orthoDown, locale)} note="Tùy chính sách từng phòng khám" />
              </div>
            </div>
          )}

          {activeId === 'dt04' && (
            <div className="space-y-2 text-xs">
              {appointments.slice(0, 6).map((a) => {
                const srv = dataset.services.find((s) => s.id === a.serviceId);
                const br = dataset.branches.find((b) => b.id === a.branchId);
                return (
                  <div key={a.id} className="p-3 border border-[#D6E2E4] rounded flex justify-between gap-2">
                    <div><p className="font-semibold text-[#0F2233]">{srv?.nameVi}</p><p className="text-[#5D6F80]">{br?.name}</p></div>
                    <div className="text-right font-mono"><p>{a.date} · {a.startTime}</p><p className="text-[#0B4F54]">{a.status}</p></div>
                  </div>
                );
              })}
              <Button size="sm" variant="secondary" onClick={() => navigate('/account')}>Mở hồ sơ gia đình <ArrowRight className="w-3.5 h-3.5" /></Button>
            </div>
          )}

          {activeId === 'dt05' && (
            <div className="space-y-3 text-xs">
              <div className="flex gap-2">
                <input value={journalInput} onChange={(e) => setJournalInput(e.target.value)} placeholder="Ghi chú chăm sóc hôm nay..." className="flex-1 h-9 px-3 border border-[#D6E2E4] rounded" />
                <Button size="sm" onClick={addJournal}>Lưu</Button>
              </div>
              <div className="divide-y divide-[#EFF7F6] border border-[#D6E2E4] rounded">
                {journalEntries.map((j) => (
                  <div key={j.id} className="p-3"><span className="font-mono text-[#5D6F80]">{j.date}</span><p className="text-[#0F2233] mt-0.5">{j.text}</p></div>
                ))}
              </div>
            </div>
          )}

          {activeId === 'dt06' && (
            <div className="divide-y divide-[#EFF7F6] border border-[#D6E2E4] rounded text-xs">
              {TOOTH_MILESTONES.map((m) => (
                <div key={m.age} className="p-3 flex justify-between gap-3">
                  <span className="font-mono font-semibold text-[#0B4F54]">{m.age}</span>
                  <span className="text-[#3E5163]">{m.teeth}</span>
                </div>
              ))}
            </div>
          )}

          {activeId === 'dt07' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {dataset.orthoCases.map((oc) => (
                <div key={oc.id} className="p-4 border border-[#D6E2E4] rounded">
                  <p className="font-semibold text-[#0F2233]">{oc.patientName}</p>
                  <p className="text-[#5D6F80] mt-0.5">{oc.modality} · Khay {oc.currentTray}/{oc.totalTrays}</p>
                  <div className="h-2 bg-[#EFF7F6] rounded mt-2 overflow-hidden"><div className="h-full bg-[#0B4F54]" style={{ width: `${Math.round((oc.currentTray / oc.totalTrays) * 100)}%` }} /></div>
                  <p className="text-[#5D6F80] mt-2">Hẹn chỉnh: {oc.nextAdjustment}</p>
                </div>
              ))}
            </div>
          )}

          {activeId === 'dt08' && (
            <div className="space-y-3 text-xs">
              {dataset.implantCases.map((ic) => (
                <div key={ic.id} className="p-3 border border-[#D6E2E4] rounded flex justify-between">
                  <div><p className="font-semibold">{ic.brand} — R{ic.toothNumber}</p><p className="font-mono text-[#5D6F80]">Lot: {ic.lotNumber}</p></div>
                  <span className="font-mono text-[#117A54] font-semibold">BH {ic.warrantyYears} năm (mẫu)</span>
                </div>
              ))}
              {labOrders.slice(0, 3).map((lo) => (
                <div key={lo.id} className="p-3 border border-[#D6E2E4] rounded flex justify-between">
                  <div><p className="font-semibold">{lo.restorationType} ({lo.code})</p><p className="text-[#5D6F80]">Mã BN: {lo.patientCode}</p></div>
                  <span className="font-mono text-[#0B4F54] font-semibold">BH {lo.warrantyMonths} tháng</span>
                </div>
              ))}
            </div>
          )}

          {activeId === 'dt09' && (
            <div className="space-y-3 text-xs">
              <p className="text-[#5D6F80]">Ghi lại kỳ vọng cá nhân để bác sĩ tham khảo trước buổi tư vấn (không thay thế đánh giá lâm sàng).</p>
              <textarea value={smileGoal} onChange={(e) => setSmileGoal(e.target.value)} rows={4} className="w-full p-3 border border-[#D6E2E4] rounded text-sm" />
              <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/imaging')}>Mở không gian minh họa nụ cười <ArrowRight className="w-3.5 h-3.5" /></Button>
            </div>
          )}

          {['dt10', 'dt11', 'dt13'].includes(activeId) && (
            <div className="space-y-4 text-xs">
              <p className="text-[#3E5163]">
                {activeId === 'dt10' && 'Sơ đồ răng tương tác FDI hỗ trợ hàm vĩnh viễn (32), răng sữa (20), hỗn hợp, Undo/Redo bản nháp và khóa bản ký.'}
                {activeId === 'dt11' && 'Biểu đồ nha chu cho phép bác sĩ ghi nhận độ sâu túi nướu, tụt nướu, chảy máu khi thăm dò, độ lung lay và vùng chẽ.'}
                {activeId === 'dt13' && `Hiện có ${treatmentPlans.length} kế hoạch điều trị mẫu liên thông dự toán và đồng thuận.`}
              </p>
              {!isClinicalUser && (
                <p className="text-[#A65C08] font-medium">Lưu ý: Chỉnh sửa hồ sơ lâm sàng chỉ dành cho tài khoản bác sĩ / nhân sự được phân quyền.</p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => navigate(activeId === 'dt13' ? '/workspace/treatment-plans' : '/workspace/odontogram')}>
                  Mở phân hệ tương ứng <ArrowRight className="w-3.5 h-3.5" />
                </Button>
                <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/clinical-command')}>
                  Mở Trung tâm lâm sàng
                </Button>
              </div>
            </div>
          )}

          {activeId === 'dt12' && (
            <div className="space-y-3 text-xs">
              <p className="text-[#5D6F80]">Minh họa trước / sau sử dụng ảnh mẫu phi định danh — không cam kết kết quả điều trị cụ thể.</p>
              <div className="relative aspect-[16/8] rounded-md overflow-hidden bg-[#0F2233]">
                <SafeImage src={dataset.medicalImages[2]?.imageRef || ''} alt="Sau minh họa" className="w-full h-full object-cover" />
                <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - slider}% 0 0)` }}>
                  <SafeImage src={dataset.medicalImages[1]?.imageRef || ''} alt="Trước minh họa" className="w-full h-full object-cover" />
                </div>
                <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${slider}%` }} />
              </div>
              <input type="range" min={10} max={90} value={slider} onChange={(e) => setSlider(Number(e.target.value))} className="w-full accent-[#0B4F54]" />
            </div>
          )}

          {activeId === 'dt14' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="block">Giá dịch vụ<input type="number" step={100000} value={srvPrice} onChange={(e) => setSrvPrice(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Vật tư<input type="number" step={50000} value={srvMat} onChange={(e) => setSrvMat(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Chi phí Labo<input type="number" step={100000} value={srvLab} onChange={(e) => setSrvLab(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Nhân công trực tiếp<input type="number" step={50000} value={srvLabor} onChange={(e) => setSrvLabor(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatCell label="Tổng giá vốn trực tiếp" value={formatVnd(srvCostTotal, locale)} note="Vật tư + Labo + Nhân công" />
                <StatCell label="Lợi nhuận đóng góp" value={formatVnd(srvMargin, locale)} note="Trước chi phí cố định" />
                <StatCell label="Biên đóng góp" value={`${Math.round((srvMargin / Math.max(1, srvPrice)) * 100)}%`} note="Ước tính quản trị" />
              </div>
            </div>
          )}

          {activeId === 'dt15' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">Chi phí cố định / tháng<input type="number" step={10000000} value={fixedCost} onChange={(e) => setFixedCost(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Giá trị TB / lượt<input type="number" step={100000} value={avgTicket} onChange={(e) => setAvgTicket(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Tỷ lệ biến phí (%)<input type="number" min={5} max={90} value={varCostPct} onChange={(e) => setVarCostPct(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <StatCell label="Điểm hòa vốn (lượt / tháng)" value={`${breakEvenVisits} lượt`} note="Tính theo công thức CP cố định / Biên đóng góp" />
                <StatCell label="Doanh thu hòa vốn" value={formatVnd(breakEvenVisits * avgTicket, locale)} note="Số liệu giả định quản trị" />
              </div>
            </div>
          )}

          {activeId === 'dt16' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="block">Số ghế<input type="number" min={1} value={chairsCount} onChange={(e) => setChairsCount(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Giờ mở cửa/ngày<input type="number" min={1} max={24} value={openHours} onChange={(e) => setOpenHours(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Ngày/tháng<input type="number" min={1} max={31} value={daysMonth} onChange={(e) => setDaysMonth(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Giờ đặt thực tế<input type="number" min={0} value={bookedHours} onChange={(e) => setBookedHours(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <StatCell label="Tổng công suất khả dụng" value={`${availChairHours} giờ`} note="Ghế × Giờ × Ngày" />
                <StatCell label="Tỷ lệ lấp đầy ghế" value={`${chairUtilPct}%`} note="Không tính thời gian khử khuẩn bảo trì" />
              </div>
            </div>
          )}

          {activeId === 'dt17' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <label className="block">Số ghế đầu tư<input type="number" min={1} value={startChairs} onChange={(e) => setStartChairs(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Đơn giá ghế + phụ kiện<input type="number" step={10000000} value={chairUnitCost} onChange={(e) => setChairUnitCost(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Cải tạo mặt bằng<input type="number" step={20000000} value={fitoutCost} onChange={(e) => setFitoutCost(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Thiết bị X-quang<input type="number" step={20000000} value={xrayCost} onChange={(e) => setXrayCost(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
                <label className="block">Vốn lưu động dự phòng<input type="number" step={20000000} value={workingCap} onChange={(e) => setWorkingCap(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" /></label>
              </div>
              <StatCell label="Tổng dự toán khởi tạo (ước tính)" value={formatVnd(startupTotal, locale)} note="Chưa gồm phí pháp lý giấy phép địa phương" />
            </div>
          )}

          {activeId === 'dt18' && (
            <div className="overflow-x-auto text-xs">
              <table className="w-full border border-[#D6E2E4]">
                <thead><tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left"><th className="p-2.5">Vật tư</th><th className="p-2.5 text-right">Tồn</th><th className="p-2.5 text-right">Định mức</th><th className="p-2.5 text-right">Đề xuất nhập</th></tr></thead>
                <tbody className="divide-y divide-[#EFF7F6]">
                  {inventoryLots.map((lot) => {
                    const need = Math.max(0, lot.minLevel * 2 - lot.quantity);
                    return (
                      <tr key={lot.id}>
                        <td className="p-2.5 font-medium">{lot.name}</td>
                        <td className="p-2.5 text-right font-mono">{lot.quantity} {lot.unit}</td>
                        <td className="p-2.5 text-right font-mono">{lot.minLevel}</td>
                        <td className="p-2.5 text-right font-mono font-semibold text-[#0B4F54]">{lot.recalled ? 'Khóa (Recall)' : need > 0 ? `+${need}` : 'Đủ'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeId === 'dt19' && (
            <div className="space-y-4 text-xs">
              <label className="block max-w-xs">Công suất hoàn thành / ngày (đơn)
                <input type="number" min={1} value={dailyLabCap} onChange={(e) => setDailyLabCap(Number(e.target.value))} className="mt-1 w-full h-9 px-2 border border-[#D6E2E4] rounded font-mono" />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <StatCell label="Tổng đơn Labo hiện có" value={labOrders.length} note="Tính trực tiếp từ dữ liệu Lab" />
                <StatCell label="Ước tính ngày giải quyết hết" value={`${daysToClearLab} ngày`} note="Với năng lực sản xuất khai báo" />
              </div>
              <Button size="sm" variant="secondary" onClick={() => navigate('/workspace/lab')}>Mở bảng Kanban Labo <ArrowRight className="w-3.5 h-3.5" /></Button>
            </div>
          )}

          {activeId === 'dt20' && (
            <div className="space-y-3 text-xs">
              <p className="text-[#5D6F80]">Phân bổ mật độ chi nhánh công khai theo dữ liệu mẫu (không chứa vị trí bệnh nhân cá nhân).</p>
              <table className="w-full border border-[#D6E2E4]">
                <thead><tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left"><th className="p-2.5">Tỉnh / Thành phố</th><th className="p-2.5 text-right">Số cơ sở</th><th className="p-2.5 text-right">Tổng ghế</th><th className="p-2.5 text-right">Cấp cứu 24/7</th></tr></thead>
                <tbody className="divide-y divide-[#EFF7F6]">
                  {cityStats.map((cs) => (
                    <tr key={cs.city}>
                      <td className="p-2.5 font-medium">{cs.city}</td>
                      <td className="p-2.5 text-right font-mono">{cs.branches}</td>
                      <td className="p-2.5 text-right font-mono">{cs.chairs}</td>
                      <td className="p-2.5 text-right font-mono">{cs.open24h}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Button size="sm" variant="secondary" onClick={() => navigate('/map')}><Calculator className="w-3.5 h-3.5" /> Xem bản đồ thông minh</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
