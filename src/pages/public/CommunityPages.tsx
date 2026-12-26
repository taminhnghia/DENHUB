import React from 'react';
import { Check } from 'lucide-react';
import { useDenhub } from '../../services/store';
import { Button, SafeImage, SectionHeading } from '../../components/ui/Primitives';

export const JournalPage: React.FC = () => {
  const { dataset, locale } = useDenhub();
  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="Kiến thức sức khỏe răng miệng"
        subtitle="Nội dung biên tập minh họa nhằm giáo dục bệnh nhân; không thay thế chẩn đoán hay chỉ định trực tiếp từ bác sĩ."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {dataset.articles.map((art) => (
          <article key={art.id} className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
            <div className="aspect-[16/9] bg-[#EFF7F6] overflow-hidden">
              <SafeImage src={art.image} alt={art.titleVi} className="w-full h-full object-cover" />
            </div>
            <div className="p-5">
              <p className="text-xs text-[#5D6F80]">{art.category} · {art.readMin} phút đọc · {art.publishedAt}</p>
              <h2 className="text-base font-semibold text-[#0F2233] mt-2">{locale === 'vi' ? art.titleVi : art.titleEn}</h2>
              <p className="text-sm text-[#3E5163] mt-2 leading-relaxed">{locale === 'vi' ? art.summaryVi : art.summaryEn}</p>
              <p className="text-xs text-[#5D6F80] mt-4 pt-3 border-t border-[#EFF7F6]">{art.author}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const PromotionsPage: React.FC = () => {
  const { claimedVouchers, claimVoucher } = useDenhub();
  const promos = [
    { code: 'PREVENT2026', title: 'Gói khám & lấy cao răng dự phòng gia đình', desc: 'Áp dụng cho khám kiểm tra định kỳ 6 tháng (không khuyến khích điều trị không cần thiết).', validUntil: '2027-03-31' },
    { code: 'PEDICARE15', title: 'Giảm 15% bôi vecni Fluor phòng sâu răng trẻ em', desc: 'Dành cho bé từ 3–12 tuổi tại các cơ sở tham gia chương trình mẫu.', validUntil: '2027-02-28' },
    { code: 'FIRSTCHECK', title: 'Tư vấn lập kế hoạch chỉnh nha & chụp sơ đồ răng FDI', desc: 'Áp dụng cho thành viên đăng ký mới trên DENHUB.', validUntil: '2027-06-30' },
  ];
  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="Ưu đãi chăm sóc dự phòng (Mẫu)"
        subtitle="DENHUB không áp dụng khuyến khích thương mại dẫn tới chỉ định điều trị y khoa không cần thiết."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {promos.map((pr) => {
          const claimed = claimedVouchers.includes(pr.code);
          return (
            <div key={pr.code} className="bg-white border border-[#D6E2E4] rounded-md p-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono font-semibold text-[#0B4F54]">{pr.code}</p>
                <h3 className="text-base font-semibold text-[#0F2233] mt-1.5">{pr.title}</h3>
                <p className="text-xs text-[#3E5163] mt-2 leading-relaxed">{pr.desc}</p>
                <p className="text-[11px] text-[#5D6F80] mt-3">Hạn dùng mẫu: {pr.validUntil}</p>
              </div>
              <Button size="sm" variant={claimed ? 'secondary' : 'primary'} className="mt-4" disabled={claimed} onClick={() => claimVoucher(pr.code)}>
                {claimed ? <><Check className="w-3.5 h-3.5" /> Đã lưu mã</> : 'Lưu mã ưu đãi'}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const MembershipPage: React.FC = () => {
  const { navigate, activeAccount, loyaltyLedger, loyaltyBalance, addLoyaltyTransaction, pushToast } = useDenhub();
  const activePatientId = activeAccount.patientId || 'pt-0001';
  const ledgerRows = loyaltyLedger.filter((t) => t.patientId === activePatientId);

  const tiers = [
    { name: 'Bệnh nhân Miễn phí', price: '0 đ / tháng', target: 'Cá nhân & gia đình', items: ['Quản lý hồ sơ răng miệng cá nhân', 'Xem lịch hẹn & sơ đồ răng FDI', 'Nhắc lịch tái khám dự phòng'] },
    { name: 'Gói Phòng khám', price: '990.000 đ / tháng', target: 'Phòng khám đơn lẻ (1–5 ghế)', items: ['Lịch hẹn chống trùng & hàng chờ', 'Bệnh án điện tử & chữ ký phiên bản', 'Báo cáo doanh thu cơ bản'] },
    { name: 'Gói Chuyên nghiệp', price: '2.400.000 đ / tháng', target: 'Phòng khám đa chuyên khoa', items: ['Quản lý kho FEFO & vật tư Implant', 'Kết nối xưởng DENHUB Lab', 'Tài chính, công nợ & phân quyền RBAC'] },
    { name: 'Gói Chuỗi Doanh nghiệp', price: '4.900.000 đ / tháng', target: 'Chuỗi từ 3 chi nhánh trở lên', items: ['Báo cáo hợp nhất đa chi nhánh', 'Danh mục dữ liệu dùng chung (Master Data)', 'Hỗ trợ tích hợp API & kiểm toán bảo mật'] },
  ];

  const handleRedeem = (points: number, ref: string, desc: string) => {
    const res = addLoyaltyTransaction({
      patientId: activePatientId,
      type: 'redeem_voucher',
      pointsDelta: -points,
      referenceCode: ref,
      description: desc,
    });
    if (!res.ok && res.error) pushToast(res.error, 'err');
  };

  const handleEarnPreventive = () => {
    addLoyaltyTransaction({
      patientId: activePatientId,
      type: 'earn_preventive',
      pointsDelta: 150,
      referenceCode: `CHK-${Math.floor(100 + Math.random() * 899)}`,
      description: 'Tích điểm mô phỏng khám kiểm tra dự phòng định kỳ',
    });
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div>
        <SectionHeading
          title="Gói thành viên & mô hình kinh doanh nền tảng"
          subtitle="Biểu phí minh họa chuẩn bị sẵn cho giai đoạn thương mại hóa; hiện chưa kích hoạt thu phí thật."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {tiers.map((tier) => (
            <div key={tier.name} className="bg-white border border-[#D6E2E4] rounded-md p-5 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#5D6F80]">{tier.target}</p>
                <h3 className="text-base font-semibold text-[#0F2233] mt-1">{tier.name}</h3>
                <p className="text-xl font-mono font-bold text-[#0B4F54] mt-3 tabular-nums">{tier.price}</p>
                <ul className="mt-4 space-y-2 text-xs text-[#3E5163]">
                  {tier.items.map((it) => <li key={it}>· {it}</li>)}
                </ul>
              </div>
              <Button size="sm" variant="secondary" className="mt-6 w-full" onClick={() => navigate('/workspace/clinic')}>
                Trải nghiệm trong Demo
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Append-only Loyalty Transaction Ledger */}
      <section className="bg-white border border-[#D6E2E4] rounded-md overflow-hidden">
        <div className="p-5 border-b border-[#D6E2E4] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0F2233]">Sổ cái điểm thưởng thành viên (Append-Only Ledger)</h2>
            <p className="text-xs text-[#5D6F80] mt-0.5">
              Số dư được tính tự động từ tổng giao dịch; không cho phép sửa số dư trực tiếp và không khuyến khích điều trị không cần thiết.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3.5 py-2 bg-[#EFF7F6] border border-[#D6E2E4] rounded-md text-right">
              <p className="text-[11px] text-[#5D6F80]">Số dư khả dụng</p>
              <p className="text-lg font-mono font-bold text-[#0B4F54] tabular-nums">{loyaltyBalance.toLocaleString('vi-VN')} điểm</p>
            </div>
            <Button size="sm" variant="secondary" onClick={handleEarnPreventive}>+150 điểm khám dự phòng</Button>
            <Button size="sm" onClick={() => handleRedeem(150, `VCH-${Math.floor(100 + Math.random() * 899)}`, 'Đổi điểm lấy voucher chăm sóc dự phòng')}>
              Đổi 150 điểm lấy voucher
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[600px]">
            <thead>
              <tr className="bg-[#F7FAFA] border-b border-[#D6E2E4] text-left text-[#5D6F80]">
                <th className="py-2.5 px-4">Ngày</th>
                <th className="py-2.5 px-4">Mã tham chiếu</th>
                <th className="py-2.5 px-4">Loại giao dịch</th>
                <th className="py-2.5 px-4">Mô tả</th>
                <th className="py-2.5 px-4 text-right">Biến động điểm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF7F6]">
              {ledgerRows.map((row) => (
                <tr key={row.id}>
                  <td className="py-2.5 px-4 font-mono text-[#5D6F80]">{row.createdAt}</td>
                  <td className="py-2.5 px-4 font-mono font-medium text-[#0F2233]">{row.referenceCode}</td>
                  <td className="py-2.5 px-4 text-[#3E5163]">{row.type}</td>
                  <td className="py-2.5 px-4 text-[#3E5163]">{row.description}</td>
                  <td className={`py-2.5 px-4 text-right font-mono font-semibold tabular-nums ${row.pointsDelta >= 0 ? 'text-[#117A54]' : 'text-[#B42318]'}`}>
                    {row.pointsDelta >= 0 ? `+${row.pointsDelta}` : row.pointsDelta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
