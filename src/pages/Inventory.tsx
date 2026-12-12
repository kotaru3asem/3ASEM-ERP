import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, PackageSearch, ClipboardCheck, FileDown, AlertTriangle, PackagePlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal, NeonButton, Badge, Field } from '../components/ui';
import { tr } from '../lib/i18n';
import { STORE_TYPES } from '../lib/storeTypes';
import type { Product, ProductVariant } from '../lib/types';

const emptyProduct = (): Product => ({
  id: '', name: '', nameEn: '', sku: '', barcode: '', category: '', brand: '',
  cost: 0, price: 0, unit: '', stock: 0, reorderLevel: 10, sold: 0, variants: [],
});

export default function Inventory() {
  const { lang, fmt, products, storeType, addProduct, updateProduct, deleteProduct, toast, purchaseOrders, receivePO, suppliers, movements } = useApp();
  const cfg = STORE_TYPES.find((s) => s.id === storeType) ?? STORE_TYPES[0];

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Product>(emptyProduct());
  const [variantsText, setVariantsText] = useState('');
  const [detail, setDetail] = useState<Product | null>(null);
  const [tab, setTab] = useState<'products' | 'po' | 'movements'>('products');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) =>
      (cat === 'all' || p.category === cat) &&
      (!q || p.name.toLowerCase().includes(q) || p.nameEn.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode.includes(q))
    );
  }, [products, query, cat]);

  const openNew = () => { setEditing(null); setForm({ ...emptyProduct(), unit: cfg.units[0].ar, category: cfg.categories[0].ar, barcode: String(Math.floor(600000000000 + Math.random() * 3e11)) }); setVariantsText(''); setFormOpen(true); };
  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({ ...p });
    setVariantsText(p.variants.map((v) => `${v.label}|${v.price}|${v.stock}`).join(', '));
    setFormOpen(true);
  };
  const save = () => {
    if (!form.name || !form.price) { toast(lang === 'ar' ? 'أدخل اسم المنتج والسعر' : 'Name and price are required', 'error'); return; }
    const variants: ProductVariant[] = variantsText.split(',').map((s, i) => s.trim()).filter(Boolean).map((s, i) => {
      const [label, price, stock] = s.split('|');
      return { id: `v-${form.sku || 'new'}-${i}`, label, price: Number(price) || form.price, stock: Number(stock) || 0, cost: form.cost };
    });
    const p: Product = { ...form, id: form.id || `p-${Date.now()}`, sku: form.sku || `SKU-${Date.now() % 10000}`, variants };
    if (editing) updateProduct(p); else addProduct(p);
    toast(lang === 'ar' ? 'تم حفظ المنتج' : 'Product saved');
    setFormOpen(false);
  };

  return (
    <div className="space-y-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* tabs + actions */}
      <div className="flex flex-wrap items-center gap-2">
        {(['products', 'po', 'movements'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${tab === t ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/55 border-white/10 hover:bg-white/8'}`}>
            {t === 'products' ? tr('inventory', lang) : t === 'po' ? tr('purchaseOrders', lang) : `${tr('stocktake', lang)} / ${tr('damagedLog', lang)}`}
          </button>
        ))}
        <div className="flex-1" />
        {tab === 'products' && (
          <NeonButton onClick={openNew}><Plus size={16} /> {tr('addProduct', lang)}</NeonButton>
        )}
      </div>

      {tab === 'products' && (
        <>
          <div className="flex flex-wrap gap-3">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr('search', lang)} className="input-glass !w-full sm:!w-72 text-sm" />
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="input-glass !w-auto text-sm">
              <option value="all">{tr('allCategories', lang)}</option>
              {cfg.categories.map((c) => <option key={c.ar} value={c.ar}>{c[lang]}</option>)}
            </select>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p, i) => {
              const low = p.stock <= p.reorderLevel;
              return (
                <motion.div key={p.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}
                  className="glass glass-hover rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-black">{lang === 'ar' ? p.name : p.nameEn}</div>
                      <div className="font-num mt-0.5 text-[10px] text-white/35">{p.sku} · {p.barcode}</div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button onClick={() => openEdit(p)} className="rounded-lg bg-white/6 p-1.5 text-white/55 transition hover:text-cyan-300"><Pencil size={13} /></button>
                      <button onClick={() => { deleteProduct(p.id); toast(lang === 'ar' ? 'تم حذف المنتج' : 'Product deleted', 'info'); }}
                        className="rounded-lg bg-white/6 p-1.5 text-white/55 transition hover:text-rose-300"><Trash2 size={13} /></button>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge tone="accent">{p.category}</Badge>
                    {p.brand && <Badge>{p.brand}</Badge>}
                    {p.expiry && <Badge tone={p.expiry < '2027-01-01' ? 'warn' : 'neutral'}>{tr('expiry', lang)}: {p.expiry}</Badge>}
                    {p.warrantyMonths ? <Badge>{tr('warrantyMonths', lang)}: {p.warrantyMonths}</Badge> : null}
                    {p.condition === 'used' && <Badge tone="warn">{tr('usedDevice', lang)}</Badge>}
                    {p.season && <Badge>{p.season}</Badge>}
                    {low && <Badge tone="danger"><AlertTriangle size={10} /> {tr('lowStock', lang)}</Badge>}
                  </div>

                  <div className="mt-3 flex items-end justify-between">
                    <div className="font-num text-xs text-white/45">
                      {tr('stock', lang)}: <span className={`font-black ${low ? 'text-amber-300' : 'text-white'}`}>{p.stock}</span> {p.unit}
                      <span className="mx-2 text-white/20">|</span>
                      {tr('sold', lang) === 'sold' ? 'Sold' : 'مبيع'}: {p.sold}
                    </div>
                    <div className="font-num text-base font-black accent-text">{fmt(p.price)}</div>
                  </div>
                  {p.variants.length > 0 && (
                    <button onClick={() => setDetail(p)} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/5 py-1.5 text-[11px] font-bold text-white/55 transition hover:bg-white/10">
                      <PackageSearch size={12} /> {p.variants.length} {tr('variants', lang)}
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </>
      )}

      {tab === 'po' && (
        <div className="glass overflow-x-auto rounded-2xl p-5">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-white/10 text-start text-[11px] font-bold text-white/40">
              <th className="p-3 text-start">{tr('ref', lang)}</th>
              <th className="p-3 text-start">{tr('suppliers', lang)}</th>
              <th className="p-3 text-start">{tr('date', lang)}</th>
              <th className="p-3 text-start">{tr('items', lang)}</th>
              <th className="p-3 text-start">{tr('total', lang)}</th>
              <th className="p-3 text-start">{tr('status', lang)}</th>
            </tr></thead>
            <tbody>
              {purchaseOrders.map((po) => (
                <tr key={po.id} className="border-b border-white/5 transition hover:bg-white/3">
                  <td className="font-num p-3 font-bold">{po.id}</td>
                  <td className="p-3">{suppliers.find((s) => s.id === po.supplierId)?.name}</td>
                  <td className="font-num p-3 text-white/50">{new Date(po.date).toLocaleDateString()}</td>
                  <td className="font-num p-3">{po.items}</td>
                  <td className="font-num p-3 font-bold">{fmt(po.total)}</td>
                  <td className="p-3">
                    {po.status === 'received' ? <Badge tone="success">{tr('received', lang)}</Badge>
                      : <button onClick={() => { receivePO(po.id); toast(lang === 'ar' ? 'تم استلام الأمر وتحديث المخزون' : 'Order received'); }} className="accent-soft accent-text rounded-lg border accent-border px-2.5 py-1 text-[11px] font-bold transition hover:bg-white/10">
                          <PackagePlus size={12} className="inline" /> {tr('pending', lang)} — استلام
                        </button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'movements' && (
        <div className="glass overflow-x-auto rounded-2xl p-5">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-white/10 text-[11px] font-bold text-white/40">
              <th className="p-3 text-start">{tr('date', lang)}</th>
              <th className="p-3 text-start">{tr('product', lang)}</th>
              <th className="p-3 text-start">{tr('items', lang)}</th>
              <th className="p-3 text-start">{tr('quantity', lang)}</th>
              <th className="p-3 text-start">{tr('note', lang)}</th>
            </tr></thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id} className="border-b border-white/5">
                  <td className="font-num p-3 text-white/50">{new Date(m.date).toLocaleDateString()}</td>
                  <td className="p-3">{products.find((p) => p.id === m.productId)?.name ?? '—'}</td>
                  <td className="p-3">
                    {m.type === 'in' && <Badge tone="success">{lang === 'ar' ? 'إدخال' : 'Stock In'}</Badge>}
                    {m.type === 'out' && <Badge>{lang === 'ar' ? 'إخراج' : 'Stock Out'}</Badge>}
                    {m.type === 'damaged' && <Badge tone="danger">{tr('damagedLog', lang)}</Badge>}
                    {m.type === 'audit' && <Badge tone="warn">{tr('stocktake', lang)}</Badge>}
                  </td>
                  <td className="font-num p-3 font-bold">{m.qty}</td>
                  <td className="p-3 text-white/45">{m.note ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ---------- dynamic product form ---------- */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={`${editing ? tr('edit', lang) : tr('addProduct', lang)} — ${cfg.name[lang]}`} wide>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={tr('productName', lang)}>
            <input className="input-glass" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label={`${tr('productName', lang)} (EN)`}>
            <input className="input-glass" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
          </Field>
          <Field label={tr('category', lang)}>
            <select className="input-glass" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {cfg.categories.map((c) => <option key={c.ar} value={c.ar}>{c[lang]}</option>)}
            </select>
          </Field>
          <Field label={tr('brand', lang)}>
            <input className="input-glass" value={form.brand ?? ''} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </Field>
          <Field label={tr('cost', lang)}>
            <input type="number" className="input-glass font-num" value={form.cost || ''} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} />
          </Field>
          <Field label={tr('price', lang)}>
            <input type="number" className="input-glass font-num" value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
          </Field>
          <Field label={tr('unit', lang)}>
            <select className="input-glass" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
              {cfg.units.map((u) => <option key={u.ar} value={u.ar}>{u[lang]}</option>)}
            </select>
          </Field>
          <Field label={tr('stock', lang)}>
            <input type="number" className="input-glass font-num" value={form.stock || ''} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
          </Field>
          <Field label={tr('reorder', lang)}>
            <input type="number" className="input-glass font-num" value={form.reorderLevel || ''} onChange={(e) => setForm({ ...form, reorderLevel: Number(e.target.value) })} />
          </Field>
          <Field label={tr('barcode', lang)}>
            <input className="input-glass font-num" value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} />
          </Field>

          {/* ---- industry-specific fields ---- */}
          {(storeType === 'pharmacy' || storeType === 'mobile') && (
            <>
              <Field label={tr('expiry', lang)}>
                <input type="date" className="input-glass font-num" value={form.expiry ?? ''} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
              </Field>
              <Field label={tr('batch', lang)}>
                <input className="input-glass font-num" value={form.batch ?? ''} onChange={(e) => setForm({ ...form, batch: e.target.value })} />
              </Field>
            </>
          )}
          {storeType === 'pharmacy' && (
            <div className="sm:col-span-2 flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/8 px-4 py-3">
              <input type="checkbox" checked={form.prescription ?? false} onChange={(e) => setForm({ ...form, prescription: e.target.checked })} className="h-4 w-4 accent-rose-400" />
              <span className="text-xs font-bold text-rose-200">{tr('prescriptionReq', lang)}</span>
            </div>
          )}
          {(storeType === 'clothing' || storeType === 'shoes') && (
            <>
              <Field label={`${tr('sizes', lang)} (S,M,L,XL / 38,40,42,44)`}>
                <input className="input-glass font-num" value={form.sizes?.join(',') ?? ''} onChange={(e) => setForm({ ...form, sizes: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} />
              </Field>
              <Field label={`${tr('colors', lang)} (أسود, أبيض)`}>
                <input className="input-glass" value={form.colors?.join(',') ?? ''} onChange={(e) => setForm({ ...form, colors: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} />
              </Field>
              <Field label={tr('season', lang)}>
                <input className="input-glass" value={form.season ?? ''} onChange={(e) => setForm({ ...form, season: e.target.value })} placeholder="صيف 2026" />
              </Field>
            </>
          )}
          {storeType === 'electronics' && (
            <>
              <Field label={tr('serial', lang)}>
                <input className="input-glass font-num" value={form.serial ?? ''} onChange={(e) => setForm({ ...form, serial: e.target.value })} />
              </Field>
              <Field label={tr('warrantyMonths', lang)}>
                <input type="number" className="input-glass font-num" value={form.warrantyMonths ?? ''} onChange={(e) => setForm({ ...form, warrantyMonths: Number(e.target.value) })} />
              </Field>
            </>
          )}
          {storeType === 'mobile' && (
            <>
              <Field label={tr('condition', lang)}>
                <select className="input-glass" value={form.condition ?? 'new'} onChange={(e) => setForm({ ...form, condition: e.target.value as 'new' | 'used' })}>
                  <option value="new">{tr('newDevice', lang)}</option>
                  <option value="used">{tr('usedDevice', lang)}</option>
                </select>
              </Field>
              <Field label={tr('storage', lang)}>
                <input className="input-glass font-num" value={form.storage ?? ''} onChange={(e) => setForm({ ...form, storage: e.target.value })} placeholder="128GB" />
              </Field>
              <Field label={tr('ram', lang)}>
                <input className="input-glass font-num" value={form.ram ?? ''} onChange={(e) => setForm({ ...form, ram: e.target.value })} placeholder="8GB" />
              </Field>
            </>
          )}

          {(storeType === 'clothing' || storeType === 'shoes' || storeType === 'mobile') && (
            <div className="sm:col-span-2">
              <Field label={`${tr('variants', lang)} — ${tr('addVariantHint', lang)}`}>
                <textarea className="input-glass" rows={2} value={variantsText} onChange={(e) => setVariantsText(e.target.value)} placeholder="M / أسود|59|20, L / أبيض|62|15" />
              </Field>
            </div>
          )}
        </div>
        <div className="mt-5 flex gap-2">
          <NeonButton className="flex-1" onClick={save}>{tr('save', lang)}</NeonButton>
          <NeonButton variant="ghost" onClick={() => setFormOpen(false)}>{tr('cancel', lang)}</NeonButton>
        </div>
      </Modal>

      {/* variants detail */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`${tr('variants', lang)} — ${detail?.name ?? ''}`}>
        {detail && (
          <div className="space-y-2">
            {detail.variants.map((v) => (
              <div key={v.id} className="glass flex items-center justify-between rounded-xl p-3">
                <div>
                  <div className="text-sm font-bold">{v.label}</div>
                  <div className="font-num text-[10px] text-white/40">
                    {v.imei && `IMEI: ${v.imei}`} {v.serial && `S/N: ${v.serial}`} {v.condition === 'used' && `— ${tr('usedDevice', lang)}`}
                  </div>
                </div>
                <div className="text-end">
                  <div className="font-num font-black accent-text">{fmt(v.price)}</div>
                  <div className="font-num text-[10px] text-white/40">{tr('stock', lang)}: {v.stock}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
