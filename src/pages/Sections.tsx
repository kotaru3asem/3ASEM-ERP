import { motion } from 'framer-motion';
import {
  Wrench, Truck, ShieldCheck, CalendarDays, Heart, Tag, ClipboardList,
  TriangleAlert, Boxes, Repeat, Plus, CheckCircle2, Clock, PackageCheck, LayoutGrid,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STORE_TYPES } from '../lib/storeTypes';
import { Modal, NeonButton, Badge, Field, TiltCard } from '../components/ui';
import { tr } from '../lib/i18n';
import type { RepairTicket, DeliveryOrder } from '../lib/types';

const ICONS: Record<string, React.ElementType> = {
  wrench: Wrench, truck: Truck, shield: ShieldCheck, calendar: CalendarDays,
  heart: Heart, tag: Tag, clipboard: ClipboardList, alert: TriangleAlert,
  repeat: Repeat, boxes: Boxes,
};

const STATUS_LABELS = [
  { ar: 'مستلم', en: 'Received' },
  { ar: 'قيد التنفيذ', en: 'In Progress' },
  { ar: 'جاهز / مكتمل', en: 'Ready / Done' },
];

export default function Sections({ sectionId, onSelect }: { sectionId: string; onSelect?: (id: string) => void }) {
  const { lang, storeType, repairs, deliveries, advanceRepair, addRepair, advanceDelivery, products, fmt, toast, staff } = useApp();
  const ar = lang === 'ar';
  const cfg = STORE_TYPES.find((s) => s.id === storeType) ?? STORE_TYPES[0];
  if (sectionId === 'sections') {
    return (
      <div dir={ar ? 'rtl' : 'ltr'}>
        <Header icon={LayoutGrid} title={ar ? 'أقسام المتجر' : 'Store Sections'} sub={ar ? 'كل الوحدات الخاصة بنوع متجرك في مكان واحد' : 'Every module tailored to your store in one place'} />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cfg.sections.map((s, i) => {
            const SectionIcon = ICONS[s.icon] ?? Boxes;
            return (
              <motion.button key={s.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                onClick={() => onSelect?.(['pos', 'inventory', 'accounting', 'staff', 'settings'].includes(s.id) ? s.id : `sec-${s.id}`)}
                className="glass glass-hover group rounded-2xl p-5 text-start transition hover:-translate-y-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="gradient-accent flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg transition-transform group-hover:scale-110">
                    <SectionIcon size={22} className="text-white" />
                  </div>
                  <span className="accent-soft accent-text rounded-lg border accent-border px-2 py-1 text-[10px] font-bold">{ar ? 'متاح' : 'Available'}</span>
                </div>
                <h3 className="mt-4 text-base font-black">{s.name[ar ? 'ar' : 'en']}</h3>
                <p className="mt-1.5 min-h-10 text-xs leading-relaxed text-white/50">{s.desc[ar ? 'ar' : 'en']}</p>
                <div className="mt-4 flex items-center gap-2 text-xs font-bold accent-text">{ar ? 'فتح القسم' : 'Open section'} <span aria-hidden>←</span></div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  const section = cfg.sections.find((s) => `sec-${s.id}` === sectionId) ?? cfg.sections[0];
  const Icon = ICONS[section.icon] ?? Boxes;

  const [newRepair, setNewRepair] = useState(false);
  const [rf, setRf] = useState({ device: '', issue: '', tech: staff.find((s) => s.role === 'technician')?.name.split('|')[0].trim() ?? '' });

  // section-specific data views
  if (section.id === 'repairs' || section.id === 'delivery') {
    const isRepair = section.id === 'repairs';
    const items = isRepair ? repairs : deliveries;
    const advance = isRepair ? advanceRepair : advanceDelivery;
    return (
      <div dir={ar ? 'rtl' : 'ltr'}>
        <Header icon={Icon} title={section.name[ar ? 'ar' : 'en']} sub={section.desc[ar ? 'ar' : 'en']} />
        <div className="mt-6 flex justify-end">
          {isRepair && <NeonButton onClick={() => setNewRepair(true)}><Plus size={16} /> {ar ? 'تذكرة صيانة جديدة' : 'New Repair Ticket'}</NeonButton>}
        </div>
        {items.length === 0 ? (
          <EmptyBox text={ar ? 'لا توجد طلبات حتى الآن' : 'No orders yet'} />
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((it, i) => (
              <motion.div key={it.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <TiltCard className="glass glass-hover rounded-2xl p-5">
                  <div className="flex items-start justify-between">
                    <div className="accent-soft flex h-11 w-11 items-center justify-center rounded-xl border accent-border">
                      {isRepair ? <Wrench size={19} className="accent-text" /> : <Truck size={19} className="accent-text" />}
                    </div>
                    <Badge tone={it.status === 2 ? 'success' : it.status === 1 ? 'warn' : 'accent'}>
                      {it.status === 2 ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                      {STATUS_LABELS[it.status][ar ? 'ar' : 'en']}
                    </Badge>
                  </div>
                  <div className="font-num mt-3 text-[11px] font-black text-white/40">{it.id}</div>
                  <div className="mt-0.5 text-sm font-black leading-snug">{isRepair ? (it as RepairTicket).device : (it as DeliveryOrder).item}</div>
                  <div className="mt-1 text-xs text-white/50">
                    {isRepair ? `${ar ? 'العطل' : 'Issue'}: ${(it as RepairTicket).issue}` : `${ar ? 'العميل' : 'Customer'}: ${(it as DeliveryOrder).customer}`}
                  </div>
                  <div className="mt-2 text-[11px] text-white/40">
                    {isRepair ? `${ar ? 'الفني' : 'Technician'}: ${(it as RepairTicket).tech}` : ''} · {new Date(it.date).toLocaleDateString()}
                  </div>
                  {it.status < 2 && (
                    <NeonButton variant="ghost" className="mt-4 w-full" onClick={() => { advance(it.id); toast(ar ? 'تم تحديث الحالة' : 'Status updated'); }}>
                      {ar ? 'نقل للمرحلة التالية' : 'Advance Stage'}
                    </NeonButton>
                  )}
                </TiltCard>
              </motion.div>
            ))}
          </div>
        )}

        <Modal open={newRepair} onClose={() => setNewRepair(false)} title={ar ? 'تذكرة صيانة جديدة' : 'New Repair Ticket'}>
          <div className="space-y-3">
            <Field label={ar ? 'الجهاز' : 'Device'}>
              <input className="input-glass" value={rf.device} onChange={(e) => setRf({ ...rf, device: e.target.value })} placeholder="آيفون 14 — لا يعمل الصوت" />
            </Field>
            <Field label={ar ? 'وصف العطل' : 'Issue'}>
              <input className="input-glass" value={rf.issue} onChange={(e) => setRf({ ...rf, issue: e.target.value })} />
            </Field>
            <Field label={ar ? 'الفني المسؤول' : 'Assigned Technician'}>
              <input className="input-glass" value={rf.tech} onChange={(e) => setRf({ ...rf, tech: e.target.value })} />
            </Field>
            <NeonButton className="w-full" onClick={() => {
              if (!rf.device) { toast(ar ? 'أدخل بيانات الجهاز' : 'Device required', 'error'); return; }
              addRepair({ id: `RT-${Date.now() % 1000}`, device: rf.device, issue: rf.issue, tech: rf.tech, status: 0, date: new Date().toISOString() });
              toast(ar ? 'تم إنشاء التذكرة' : 'Ticket created');
              setNewRepair(false); setRf({ ...rf, device: '', issue: '' });
            }}>{tr('save', lang)}</NeonButton>
          </div>
        </Modal>
      </div>
    );
  }

  // generic rich section: warranty / seasons / brands / loyalty / prescriptions / tradein / expiry
  const brandMap = new Map<string, { count: number; sold: number; rev: number }>();
  products.forEach((p) => {
    const b = p.brand ?? '—';
    const cur = brandMap.get(b) ?? { count: 0, sold: 0, rev: 0 };
    cur.count += 1; cur.sold += p.sold; cur.rev += p.sold * p.price;
    brandMap.set(b, cur);
  });
  const brands = [...brandMap.entries()].sort((a, b) => b[1].rev - a[1].rev);
  const seasons = [...new Set(products.map((p) => p.season).filter(Boolean))] as string[];
  const nearExpiry = products.filter((p) => p.expiry).sort((a, b) => (a.expiry ?? '').localeCompare(b.expiry ?? ''));
  const withImei = products.filter((p) => p.variants.some((v) => v.imei));
  const withWarranty = products.filter((p) => p.warrantyMonths);

  return (
    <div dir={ar ? 'rtl' : 'ltr'}>
      <Header icon={Icon} title={section.name[ar ? 'ar' : 'en']} sub={section.desc[ar ? 'ar' : 'en']} />

      <div className="mt-6 space-y-5">
        {/* brands performance */}
        {(section.id === 'brands' || section.id === 'loyalty') && (
          <div className="glass rounded-2xl p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-black"><Tag size={15} className="accent-text" /> {tr('brandsPerf', lang)}</h3>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {brands.map(([name, d], i) => (
                <motion.div key={name} initial={{ opacity: 0, x: ar ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="glass rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black">{name}</span>
                    <Badge tone="accent">{d.count} {ar ? 'منتج' : 'items'}</Badge>
                  </div>
                  <div className="font-num mt-2 text-xs text-white/50">{ar ? 'مبيعات' : 'Sold'}: {d.sold} — {fmt(d.rev, 0)}</div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/6">
                    <motion.div className="h-full rounded-full gradient-accent" initial={{ width: 0 }}
                      animate={{ width: `${(d.rev / brands[0][1].rev) * 100}%` }} transition={{ delay: 0.2 + i * 0.05, duration: 0.6 }} />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* seasons */}
        {section.id === 'seasons' && (
          <div className="glass rounded-2xl p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-black"><CalendarDays size={15} className="accent-text" /> {tr('seasonCollections', lang)}</h3>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {seasons.map((s, i) => {
                const items = products.filter((p) => p.season === s);
                const rev = items.reduce((a, p) => a + p.sold * p.price, 0);
                return (
                  <motion.div key={s} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                    className="glass glass-hover rounded-2xl p-4 text-center">
                    <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl accent-soft border accent-border">
                      <CalendarDays size={20} className="accent-text" />
                    </div>
                    <div className="text-sm font-black">{s}</div>
                    <div className="font-num mt-1 text-[11px] text-white/45">{items.length} {ar ? 'قطعة' : 'items'}</div>
                    <div className="font-num mt-1 text-sm font-black accent-text">{fmt(rev, 0)}</div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* warranty / tradein */}
        {(section.id === 'warranty' || section.id === 'tradein') && (
          <div className="glass overflow-x-auto rounded-2xl p-5">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-black">
              <ShieldCheck size={15} className="accent-text" /> {section.id === 'warranty' ? tr('warranty', lang) : tr('tradein', lang)}
            </h3>
            <table className="w-full min-w-[560px] text-sm">
              <thead><tr className="border-b border-white/10 text-[11px] font-bold text-white/40">
                <th className="p-3 text-start">{tr('product', lang)}</th>
                <th className="p-3 text-start">{tr('brand', lang)}</th>
                <th className="p-3 text-start">{section.id === 'tradein' ? tr('condition', lang) : tr('warrantyMonths', lang)}</th>
                <th className="p-3 text-start">{tr('stock', lang)}</th>
              </tr></thead>
              <tbody>
                {(section.id === 'tradein' ? products.filter((p) => p.condition === 'used' || p.variants.some((v) => v.condition === 'used')) : withWarranty).map((p) => (
                  <tr key={p.id} className="border-b border-white/5">
                    <td className="p-3 font-bold">{ar ? p.name : p.nameEn}</td>
                    <td className="p-3 text-white/55">{p.brand}</td>
                    <td className="p-3">{section.id === 'tradein'
                      ? <Badge tone="warn">{p.variants.some((v) => v.condition === 'used') || p.condition === 'used' ? tr('usedDevice', lang) : tr('newDevice', lang)}</Badge>
                      : <span className="font-num">{p.warrantyMonths} {ar ? 'شهر' : 'mo'}</span>}</td>
                    <td className="font-num p-3">{p.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* prescriptions & expiry (pharmacy) */}
        {(section.id === 'prescriptions' || section.id === 'expiry') && (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="glass rounded-2xl p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-black">
                <ClipboardList size={15} className="accent-text" /> {section.id === 'prescriptions' ? tr('prescriptions', lang) : tr('expiryAlerts', lang)}
              </h3>
              <div className="space-y-2.5">
                {nearExpiry.map((p, i) => (
                  <motion.div key={p.id} initial={{ opacity: 0, x: ar ? 16 : -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 ${p.expiry! < '2027-01-01' ? 'border-amber-500/25 bg-amber-500/6' : 'bg-white/4 border-white/8'}`}>
                    <div>
                      <div className="text-xs font-black">{ar ? p.name : p.nameEn}</div>
                      <div className="font-num mt-0.5 text-[10px] text-white/40">{tr('batch', lang)}: {p.batch ?? '—'}</div>
                    </div>
                    <div className="text-end">
                      <div className="font-num text-xs font-black text-amber-300">{p.expiry}</div>
                      {p.prescription && <Badge tone="danger">{tr('prescriptionReq', lang)}</Badge>}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="glass rounded-2xl p-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-black"><PackageCheck size={15} className="accent-text" /> {ar ? 'ملخص الصيدلية' : 'Pharmacy Summary'}</h3>
              <div className="grid grid-cols-2 gap-3">
                <StatBox label={ar ? 'أدوية بوصفة' : 'Rx Items'} value={String(products.filter((p) => p.prescription).length)} />
                <StatBox label={ar ? 'إجمالي الأصناف' : 'Total Items'} value={String(products.length)} />
                <StatBox label={ar ? 'قرب انتهاء الصلاحية' : 'Near Expiry'} value={String(products.filter((p) => p.expiry && p.expiry < '2027-01-01').length)} />
                <StatBox label={ar ? 'مخزون منخفض' : 'Low Stock'} value={String(products.filter((p) => p.stock <= p.reorderLevel).length)} />
              </div>
            </div>
          </div>
        )}

        {/* imei registry (mobile) */}
        {section.id === 'imei' && (
          <div className="glass overflow-x-auto rounded-2xl p-5">
            <h3 className="mb-4 text-sm font-black">{ar ? 'سجل أجهزة IMEI' : 'IMEI Device Registry'}</h3>
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="border-b border-white/10 text-[11px] font-bold text-white/40">
                <th className="p-3 text-start">{tr('product', lang)}</th>
                <th className="p-3 text-start">{tr('imei', lang)}</th>
                <th className="p-3 text-start">{tr('imei2', lang)}</th>
                <th className="p-3 text-start">{tr('condition', lang)}</th>
              </tr></thead>
              <tbody>
                {withImei.flatMap((p) => p.variants.filter((v) => v.imei).map((v) => (
                  <tr key={v.id} className="border-b border-white/5">
                    <td className="p-3 font-bold">{ar ? p.name : p.nameEn} <span className="font-num text-[10px] text-white/40">— {v.label}</span></td>
                    <td className="font-num p-3 text-white/60">{v.imei}</td>
                    <td className="font-num p-3 text-white/60">{v.imei2 ?? '—'}</td>
                    <td className="p-3"><Badge tone={v.condition === 'used' ? 'warn' : 'success'}>{v.condition === 'used' ? tr('usedDevice', lang) : tr('newDevice', lang)}</Badge></td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Header({ icon: Icon, title, sub }: { icon: React.ElementType; title: string; sub: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
      <div className="gradient-accent flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg">
        <Icon size={26} className="text-white" />
      </div>
      <div>
        <h2 className="text-xl font-black">{title}</h2>
        <p className="mt-0.5 text-sm text-white/50">{sub}</p>
      </div>
    </motion.div>
  );
}

function EmptyBox({ text }: { text: string }) {
  return (
    <div className="glass mt-5 flex h-48 flex-col items-center justify-center gap-2 rounded-2xl text-white/35">
      <Wrench size={34} strokeWidth={1.2} />
      <p className="text-sm">{text}</p>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-xl p-4 text-center">
      <div className="font-num text-2xl font-black accent-text">{value}</div>
      <div className="mt-1 text-[11px] text-white/45">{label}</div>
    </div>
  );
}
