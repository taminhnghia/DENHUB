import React, { useMemo, useState } from 'react';
import { ShoppingCart, Plus, Minus, ShieldAlert } from 'lucide-react';
import { formatVnd } from '../../i18n/translations';
import { useDenhub } from '../../services/store';
import type { MarketplaceProduct } from '../../types/denhub';
import { Button, Modal, Pagination, SectionHeading } from '../../components/ui/Primitives';

const CAT_LABELS: Record<MarketplaceProduct['category'], string> = {
  equipment: 'Thiết bị nha khoa',
  materials: 'Vật liệu',
  instruments: 'Dụng cụ',
  consumables: 'Tiêu hao',
  lab_service: 'Dịch vụ Labo',
  oral_care: 'Chăm sóc tại nhà',
  furniture: 'Nội thất phòng khám',
  tech: 'Công nghệ',
  training: 'Giáo cụ đào tạo',
};

export const MarketplacePage: React.FC = () => {
  const { dataset, cart, addToCart, updateCartQty, checkoutCart, marketplaceOrders, locale, tr, activeAccount, envMode, pushToast } = useDenhub();

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('');
  const [tier, setTier] = useState<'retail' | 'b2b' | 'wholesale'>('b2b');
  const [page, setPage] = useState(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [rfqProduct, setRfqProduct] = useState<MarketplaceProduct | null>(null);
  const [rfqQty, setRfqQty] = useState('20');
  const [buyerName, setBuyerName] = useState(activeAccount.name);

  const pageSize = 12;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.marketplaceProducts.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (q && !`${p.name} ${p.sku} ${p.supplierName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [cat, dataset.marketplaceProducts, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => {
    const p = dataset.marketplaceProducts.find((x) => x.id === i.productId);
    if (!p) return s;
    const unit = i.qty >= p.wholesaleMinQty ? p.wholesalePriceVnd : i.pricingTier === 'retail' ? p.retailPriceVnd : p.b2bPriceVnd;
    return s + unit * i.qty;
  }, 0);

  const handleCheckout = () => {
    const res = checkoutCart(buyerName);
    if (res.ok) setCartOpen(false);
    else pushToast(res.error || 'Không thể thanh toán.', 'err');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
      <SectionHeading
        title="DENHUB Marketplace — Chợ vật tư & thiết bị đa nhà cung cấp"
        subtitle="300 sản phẩm mẫu từ 50 nhà cung cấp. Thiết bị và vật liệu y tế có kiểm soát chỉ dành cho cơ sở đủ điều kiện pháp lý."
        action={
          <Button onClick={() => setCartOpen(true)}>
            <ShoppingCart className="w-4 h-4" /> Giỏ hàng ({cartCount})
          </Button>
        }
      />

      {/* Filter & Pricing Tier Bar */}
      <div className="bg-white border border-[#D6E2E4] rounded-md p-4 mb-6 flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
          placeholder="Tìm sản phẩm, SKU, nhà cung cấp..."
          className="h-9 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md flex-1 min-w-[220px]"
        />
        <select value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }} className="h-9 px-2.5 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md">
          <option value="">Tất cả nhóm hàng</option>
          {(Object.keys(CAT_LABELS) as MarketplaceProduct['category'][]).map((c) => (
            <option key={c} value={c}>{CAT_LABELS[c]}</option>
          ))}
        </select>
        <div className="flex items-center p-1 bg-[#EFF7F6] rounded-md text-xs">
          {(['retail', 'b2b', 'wholesale'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setTier(mode)}
              className={`px-2.5 py-1 rounded font-medium cursor-pointer ${tier === mode ? 'bg-white text-[#0B4F54]' : 'text-[#5D6F80]'}`}
            >
              {mode === 'retail' ? 'Bán lẻ' : mode === 'b2b' ? 'Phòng khám B2B' : 'Giá sỉ (10+)'}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {paged.map((p) => {
          const price = tier === 'retail' ? p.retailPriceVnd : tier === 'b2b' ? p.b2bPriceVnd : p.wholesalePriceVnd;
          return (
            <article key={p.id} className="bg-white border border-[#D6E2E4] rounded-md p-4 flex flex-col">
              <p className="text-[11px] text-[#5D6F80] font-mono">
                {p.sku} · {CAT_LABELS[p.category]}
              </p>
              <h3 className="text-sm font-semibold text-[#0F2233] mt-1 leading-snug">{p.name}</h3>
              <p className="text-xs text-[#5D6F80] mt-1">{p.supplierName}</p>
              {p.regulated && (
                <p className="text-[11px] text-[#A65C08] mt-1.5 inline-flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3 shrink-0" /> Hàng y tế có điều kiện (B2B)
                </p>
              )}
              <div className="mt-auto pt-4 border-t border-[#EFF7F6]">
                <p className="text-base font-mono font-semibold text-[#0B4F54] tabular-nums">
                  {formatVnd(price, locale)} <span className="text-xs font-sans font-normal text-[#5D6F80]">/ {p.unit}</span>
                </p>
                <p className="text-[11px] text-[#5D6F80] mt-0.5 tabular-nums">Tồn mẫu: {p.stock} {p.unit} · Hoa hồng nền tảng 5%</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" className="flex-1" onClick={() => addToCart(p.id, tier)}>Thêm giỏ</Button>
                  <Button size="sm" variant="secondary" onClick={() => setRfqProduct(p)}>Báo giá</Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} prevLabel={tr('prev')} nextLabel={tr('next')} pageLabel={tr('pageOf')} />

      {/* Recent Orders */}
      {marketplaceOrders.length > 0 && (
        <section className="mt-10 bg-white border border-[#D6E2E4] rounded-md p-5">
          <h2 className="text-base font-semibold text-[#0F2233] mb-3">Đơn hàng đã đặt (Mô phỏng)</h2>
          <div className="divide-y divide-[#EFF7F6] text-xs">
            {marketplaceOrders.map((ord) => (
              <div key={ord.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-[#0F2233]">{ord.code}</span>
                  <span className="text-[#5D6F80] ml-2">{ord.buyerName} · {ord.createdAt} · Mã chống trùng: {ord.idempotencyKey}</span>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="font-semibold text-[#0B4F54]">{formatVnd(ord.totalVnd, locale)}</span>
                  <span className="ml-2 text-[#117A54]">Thanh toán mô phỏng</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Cart Drawer Modal */}
      <Modal open={cartOpen} onClose={() => setCartOpen(false)} title="Giỏ hàng & thanh toán mô phỏng PayOS" maxWidth="max-w-xl">
        {cart.length === 0 ? (
          <p className="text-sm text-[#5D6F80] py-6 text-center">Giỏ hàng đang trống.</p>
        ) : (
          <div className="space-y-4">
            <div className="divide-y divide-[#EFF7F6]">
              {cart.map((item) => {
                const p = dataset.marketplaceProducts.find((x) => x.id === item.productId);
                if (!p) return null;
                const unit = item.qty >= p.wholesaleMinQty ? p.wholesalePriceVnd : item.pricingTier === 'retail' ? p.retailPriceVnd : p.b2bPriceVnd;
                return (
                  <div key={item.productId} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0F2233] truncate">{p.name}</p>
                      <p className="text-xs font-mono text-[#5D6F80] tabular-nums">{formatVnd(unit, locale)} / {p.unit}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => updateCartQty(item.productId, item.qty - 1)} className="p-1 border border-[#D6E2E4] rounded cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                      <span className="w-6 text-center text-xs font-mono tabular-nums">{item.qty}</span>
                      <button onClick={() => updateCartQty(item.productId, item.qty + 1)} className="p-1 border border-[#D6E2E4] rounded cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                );
              })}
            </div>

            <label className="block text-xs text-[#3E5163]">
              Đơn vị mua hàng
              <input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="mt-1 w-full h-9 px-3 text-sm bg-[#F7FAFA] border border-[#D6E2E4] rounded-md" />
            </label>

            <div className="flex items-center justify-between pt-3 border-t border-[#D6E2E4] text-sm">
              <span className="text-[#5D6F80]">Tổng cộng (tạm tính):</span>
              <span className="font-mono font-bold text-[#0F2233] tabular-nums">{formatVnd(cartTotal, locale)}</span>
            </div>

            {envMode === 'PRODUCTION' && (
              <p className="text-xs text-[#B42318]">Chế độ Production Guard đã vô hiệu hóa thanh toán giả lập.</p>
            )}

            <Button className="w-full" onClick={handleCheckout} disabled={envMode === 'PRODUCTION'}>
              Xác nhận đặt hàng (PayOS mô phỏng)
            </Button>
          </div>
        )}
      </Modal>

      {/* RFQ Modal */}
      <Modal open={!!rfqProduct} onClose={() => setRfqProduct(null)} title="Yêu cầu báo giá sỉ (RFQ)">
        {rfqProduct && (
          <div className="space-y-4 text-sm">
            <p className="font-medium text-[#0F2233]">{rfqProduct.name}</p>
            <p className="text-xs text-[#5D6F80]">Nhà cung cấp: {rfqProduct.supplierName}</p>
            <label className="block text-xs text-[#3E5163]">
              Số lượng cần báo giá
              <input type="number" value={rfqQty} onChange={(e) => setRfqQty(e.target.value)} className="mt-1 w-full h-9 px-3 text-sm border border-[#D6E2E4] rounded-md" />
            </label>
            <Button
              className="w-full"
              onClick={() => {
                pushToast(`Đã gửi RFQ mô phỏng cho ${rfqQty} ${rfqProduct.unit} tới ${rfqProduct.supplierName}.`, 'ok');
                setRfqProduct(null);
              }}
            >
              Gửi yêu cầu báo giá
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};
