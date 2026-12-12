import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Trash2, Plus, Minus, Printer, MessageCircle, Pause, X,
  ShoppingBasket, Shirt, Tv, Smartphone, HardDrive, Check, Layers3, LayoutGrid,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal, NeonButton, Badge } from '../components/ui';
import { tr } from '../lib/i18n';
import { STORE_TYPES } from '../lib/storeTypes';
import type { CartLine, Product, ProductVariant, PaymentMethod, Sale } from '../lib/types';

const CAT_ICONS: Record<string, React.ElementType> = { supermarket: ShoppingBasket, fashion: Shirt, electronics: Tv, mobile: Smartphone, clothing: Shirt, shoes: ShoppingBasket, pharmacy: ShoppingBasket };

export default function POS() {
  const { lang, fmt, products, storeType, checkout, vatRate, toast, customers, appTexts } = useApp();
  const cfg = STORE_TYPES.find((s) => s.id === storeType) ?? STORE_TYPES[0];
  const CatIcon = (storeType && CAT_ICONS[storeType]) || LayoutGrid;

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<string>('all');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [discount, setDiscount] = useState(0);
  const [payOpen, setPayOpen] = useState(false);
  const [receipt, setReceipt] = useState<Sale | null>(null);
  const [held, setHeld] = useState<CartLine[][]>([]);

  // variant popup state
  const [variantProduct, setVariantProduct] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) || p.nameEn.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) || p.barcode.includes(q) ||
        p.variants.some((v) => v.imei?.includes(q) || v.serial?.includes(q)) ||
        (p.serial ?? '').toLowerCase().includes(q)
      );
    });
  }, [products, query, cat]);

  const addToCart = (p: Product, variant?: ProductVariant, qty = 1, priceOverride?: number) => {
    setCart((c) => {
      const key = p.id + (variant?.id ?? '');
      const existing = c.find((l) => l.productId + (l.variantId ?? '') === key);
      if (existing) {
        return c.map((l) => (l.productId + (l.variantId ?? '') === key ? { ...l, qty: l.qty + qty } : l));
      }
      return [...c, {
        productId: p.id, variantId: variant?.id, name: variant ? `${p.name} — ${variant.label}` : p.name,
        price: priceOverride ?? variant?.price ?? p.price, cost: variant?.cost ?? p.cost,
        qty, unit: p.unit, discount: 0,
      }];
    });
  };

  const onProductClick = (p: Product) => {
    if (p.variants.length > 0) { setVariantProduct(p); return; }
    if (p.stock <= 0) { toast(lang === 'ar' ? 'المنتج غير متوفر في المخزون' : 'Product out of stock', 'error'); return; }
    addToCart(p);
  };

  const subtotal = cart.reduce((a, l) => a + l.price * l.qty, 0);
  const tax = Math.round((subtotal - discount) * (vatRate / 100) * 100) / 100;
  const total = subtotal - discount + tax;

  const removeLine = (idx: number) => setCart((c) => c.filter((_, i) => i !== idx));
  const changeQty = (idx: number, delta: number) =>
    setCart((c) => c.map((l, i) => (i === idx ? { ...l, qty: Math.max(1, l.qty + delta) } : l)));

  const doCheckout = (payments: { method: PaymentMethod; amount: number }[], customerName?: string) => {
    if (!cart.length) return;
    const sale = checkout(cart, payments, discount, customerName);
    setReceipt(sale);
    setCart([]); setDiscount(0); setPayOpen(false);
    toast(`${tr('success', lang)} — ${sale.id}`);
  };

  return (
    <div className="pos-shell grid h-[calc(100dvh-72px)] gap-4 lg:h-[calc(100dvh-64px)] lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px]" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* ---------- left: product grid ---------- */}
      <div className="flex min-h-0 flex-col gap-4">
        {/* search */}
        <div className="relative">
          <Search size={17} className="absolute top-1/2 start-4 -translate-y-1/2 text-white/35" />
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('search', lang)}
            className="input-glass !py-3 !ps-11 text-sm"
          />
        </div>

        {/* categories */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setCat('all')}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${cat === 'all' ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/55 border-white/10 hover:bg-white/8'}`}>
            <CatIcon size={14} /> {tr('allCategories', lang)}
          </button>
          {cfg.categories.map((c) => (
            <button key={c.ar} onClick={() => setCat(c.ar)}
              className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${cat === c.ar ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/55 border-white/10 hover:bg-white/8'}`}>
              {c[lang]}
            </button>
          ))}
        </div>

        {/* product grid */}
        <div className="scene-3d min-h-0 flex-1 overflow-y-auto pe-1">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((p, i) => {
              const out = p.stock <= 0;
              return (
                <motion.button
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.4) }}
                  whileHover={{ y: -5, scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => onProductClick(p)}
                  className={`glass glass-hover tilt-card rounded-2xl p-4 text-start transition ${out ? 'opacity-40' : ''}`}
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <span className="badge accent-soft accent-text rounded-lg px-2 py-0.5 text-[10px] font-bold">{p.category}</span>
                    <span className={`font-num text-[10px] font-bold ${out ? 'text-rose-300' : p.stock <= p.reorderLevel ? 'text-amber-300' : 'text-white/35'}`}>
                      {p.stock} {p.unit}
                    </span>
                  </div>
                  <div className="line-clamp-2 min-h-[36px] text-sm font-black leading-snug">{lang === 'ar' ? p.name : p.nameEn}</div>
                  <div className="font-num mt-1 text-[10px] text-white/35">{p.sku} · {p.brand}</div>
                  <div className="font-num mt-2.5 text-base font-black accent-text">{fmt(p.price)}</div>
                  {p.expiry && <div className="font-num mt-1 text-[10px] text-amber-300/80">{tr('expiry', lang)}: {p.expiry}</div>}
                  {p.condition === 'used' && <Badge tone="warn">{tr('usedDevice', lang)}</Badge>}
                </motion.button>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <div className="flex h-40 items-center justify-center text-sm text-white/35">{lang === 'ar' ? 'لا توجد نتائج' : 'No results'}</div>
          )}
        </div>
      </div>

      {/* ---------- right: receipt ---------- */}
      <div className="glass flex min-h-0 flex-col rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <h3 className="text-sm font-black">{tr('cart', lang)}</h3>
          <div className="flex gap-1.5">
            <button onClick={() => { if (cart.length) { setHeld((h) => [...h, cart]); setCart([]); toast(lang === 'ar' ? 'تم تعليق الفاتورة' : 'Cart held'); } }}
              title={tr('hold', lang)} className="rounded-lg bg-white/6 p-2 text-white/60 transition hover:text-amber-300"><Pause size={15} /></button>
            <button onClick={() => setCart([])} title={tr('clear', lang)} className="rounded-lg bg-white/6 p-2 text-white/60 transition hover:text-rose-300"><Trash2 size={15} /></button>
          </div>
        </div>

        {held.length > 0 && (
          <button onClick={() => { setCart(held[held.length - 1]); setHeld((h) => h.slice(0, -1)); }}
            className="border-b border-white/8 bg-amber-500/8 px-5 py-2 text-start text-[11px] font-bold text-amber-300 transition hover:bg-amber-500/15">
            {lang === 'ar' ? `استعادة فاتورة معلقة (${held.length})` : `Restore held cart (${held.length})`}
          </button>
        )}

        {/* lines */}
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3">
          {cart.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-white/30">
              <ShoppingBasket size={36} strokeWidth={1.2} />
              <p className="text-xs">{tr('emptyCart', lang)}</p>
            </div>
          )}
          <AnimatePresence>
            {cart.map((l, idx) => (
              <motion.div key={l.productId + (l.variantId ?? '')}
                initial={{ opacity: 0, x: lang === 'ar' ? -24 : 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                className="glass rounded-xl p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{l.name}</div>
                    <div className="font-num text-[10px] text-white/40">{fmt(l.price)} / {l.unit}</div>
                  </div>
                  <button onClick={() => removeLine(idx)} className="text-white/35 transition hover:text-rose-300"><X size={14} /></button>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => changeQty(idx, -1)} className="rounded-lg bg-white/8 p-1.5 transition hover:bg-white/15"><Minus size={12} /></button>
                    <span className="font-num w-10 text-center text-sm font-black">{l.qty}</span>
                    <button onClick={() => changeQty(idx, 1)} className="rounded-lg bg-white/8 p-1.5 transition hover:bg-white/15"><Plus size={12} /></button>
                  </div>
                  <span className="font-num text-sm font-black accent-text">{fmt(l.price * l.qty)}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* totals + checkout */}
        <div className="space-y-2 border-t border-white/8 px-5 py-4">
          <Row label={tr('subtotal', lang)} value={fmt(subtotal)} />
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/50">{tr('discount', lang)}</span>
            <input type="number" min={0} value={discount || ''} onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
              placeholder="0" className="input-glass font-num !w-24 !py-1 text-end text-xs" />
          </div>
          <Row label={`${tr('tax', lang)} (${vatRate}%)`} value={fmt(tax)} />
          <div className="flex items-center justify-between border-t border-white/10 pt-2">
            <span className="text-sm font-black">{tr('total', lang)}</span>
            <span className="font-num text-xl font-black accent-text">{fmt(total)}</span>
          </div>
          <NeonButton onClick={() => setPayOpen(true)} disabled={!cart.length} className="w-full !py-3">
            {tr('checkout', lang)}
          </NeonButton>
        </div>
      </div>

      {/* ---------- variant popup ---------- */}
      <Modal open={!!variantProduct} onClose={() => setVariantProduct(null)} title={`${tr('selectSize', lang)} — ${variantProduct?.name ?? ''}`} wide>
        {variantProduct && (
          <div className="space-y-3">
            {variantProduct.sizes && (
              <div className="flex flex-wrap gap-2">
                {variantProduct.sizes.map((s) => (
                  <span key={s} className="glass rounded-lg px-3 py-1.5 font-num text-xs font-bold">{s}</span>
                ))}
              </div>
            )}
            {variantProduct.variants.map((v) => (
              <button key={v.id} disabled={v.stock <= 0}
                onClick={() => { addToCart(variantProduct, v); setVariantProduct(null); }}
                className={`glass glass-hover flex w-full items-center justify-between rounded-xl p-3.5 text-start transition disabled:opacity-35 ${v.condition === 'used' ? 'border-amber-500/30' : ''}`}>
                <div>
                  <div className="text-sm font-bold">{v.label}</div>
                  <div className="font-num mt-0.5 flex flex-wrap gap-2 text-[10px] text-white/40">
                    <span>{tr('stock', lang)}: {v.stock}</span>
                    {v.imei && <span className="font-num">IMEI: {v.imei}</span>}
                    {v.serial && <span className="font-num">S/N: {v.serial}</span>}
                    {v.condition === 'used' && <span className="text-amber-300">{tr('usedDevice', lang)}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-num font-black accent-text">{fmt(v.price)}</span>
                  <Check size={16} className="accent-text" />
                </div>
              </button>
            ))}
          </div>
        )}
      </Modal>

      {/* ---------- payment modal ---------- */}
      <PaymentModal open={payOpen} onClose={() => setPayOpen(false)} total={total} lang={lang} fmt={fmt}
        onConfirm={doCheckout} customers={customers.map((c) => c.name)} />

      {/* ---------- receipt modal ---------- */}
      <Modal open={!!receipt} onClose={() => setReceipt(null)} title={tr('printReceipt', lang)}>
        {receipt && (
          <div className="space-y-4">
            <div className="receipt-paper rounded-xl p-5 text-[12px] leading-relaxed">
              <div className="text-center font-black">{appTexts['thankYou-ar'] || (lang === 'ar' ? 'شكراً لتسوقكم معنا' : 'Thank you for shopping with us')}</div>
              <div className="font-num mt-1 text-center text-[10px]">{tr('invoiceNo', lang)}: {receipt.id}</div>
              <div className="my-2 border-t border-dashed border-gray-400" />
              {receipt.lines.map((l, i) => (
                <div key={i} className="flex justify-between">
                  <span>{l.name} × {l.qty}</span>
                  <span className="font-num">{(l.price * l.qty).toFixed(2)}</span>
                </div>
              ))}
              <div className="my-2 border-t border-dashed border-gray-400" />
              <div className="flex justify-between font-bold"><span>{tr('subtotal', lang)}</span><span className="font-num">{receipt.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>{tr('tax', lang)}</span><span className="font-num">{receipt.tax.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm font-black"><span>{tr('total', lang)}</span><span className="font-num">{receipt.total.toFixed(2)}</span></div>
              <div className="mt-2 text-center text-[10px]">{cfg.name[lang]}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <NeonButton variant="ghost" onClick={() => window.print()}><Printer size={15} /> {tr('printReceipt', lang)}</NeonButton>
              <NeonButton variant="ghost" onClick={() => toast(lang === 'ar' ? 'تم إرسال الفاتورة عبر واتساب' : 'Receipt sent via WhatsApp')}>
                <MessageCircle size={15} /> {tr('whatsapp', lang)}
              </NeonButton>
            </div>
            <NeonButton className="w-full" onClick={() => setReceipt(null)}>{tr('success', lang)} — {lang === 'ar' ? 'فاتورة جديدة' : 'New Sale'}</NeonButton>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-white/50">{label}</span>
      <span className="font-num text-xs font-bold">{value}</span>
    </div>
  );
}

function PaymentModal({ open, onClose, total, lang, fmt, onConfirm, customers }: {
  open: boolean; onClose: () => void; total: number; lang: 'ar' | 'en'; fmt: (n: number) => string;
  onConfirm: (payments: { method: PaymentMethod; amount: number }[], customerName?: string) => void;
  customers: string[];
}) {
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [customer, setCustomer] = useState('');
  const [cash, setCash] = useState('');
  const [cardAmt, setCardAmt] = useState('');

  const methods: { id: PaymentMethod; label: string; icon: React.ElementType }[] = [
    { id: 'cash', label: tr('cash', lang), icon: ShoppingBasket },
    { id: 'card', label: tr('card', lang), icon: HardDrive },
    { id: 'split', label: tr('split', lang), icon: Layers3 },
    { id: 'credit', label: tr('credit', lang), icon: Shirt },
  ];

  return (
    <Modal open={open} onClose={onClose} title={`${tr('paymentMethod', lang)} — ${tr('amountDue', lang)}: ${fmt(total)}`}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {methods.map((m) => (
            <button key={m.id} onClick={() => setMethod(m.id)}
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition ${method === m.id ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/60 border-white/10 hover:bg-white/8'}`}>
              <m.icon size={16} /> {m.label}
            </button>
          ))}
        </div>

        {method === 'split' && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs text-white/50">{tr('cash', lang)}</span>
              <input type="number" value={cash} onChange={(e) => setCash(e.target.value)} className="input-glass font-num" placeholder="0.00" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-white/50">{tr('card', lang)}</span>
              <input type="number" value={cardAmt} onChange={(e) => setCardAmt(e.target.value)} className="input-glass font-num" placeholder="0.00" />
            </label>
          </div>
        )}

        {method === 'credit' && (
          <label className="block">
            <span className="mb-1 block text-xs text-white/50">{tr('customer', lang)}</span>
            <select value={customer} onChange={(e) => setCustomer(e.target.value)} className="input-glass">
              <option value="">—</option>
              {customers.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        )}

        <NeonButton className="w-full !py-3" onClick={() => {
          const payments =
            method === 'split'
              ? [{ method: 'cash' as const, amount: Number(cash) || 0 }, { method: 'card' as const, amount: Number(cardAmt) || 0 }]
              : [{ method, amount: total }];
          onConfirm(payments, method === 'credit' ? customer || undefined : undefined);
        }}>
          <Check size={16} /> {tr('checkout', lang)} — {fmt(total)}
        </NeonButton>
      </div>
    </Modal>
  );
}
