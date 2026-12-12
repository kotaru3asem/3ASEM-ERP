import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadialBarChart, RadialBar,
} from 'recharts';
import {
  TrendingUp, TrendingDown, Receipt, AlertTriangle, Wrench, CalendarClock,
  Package, PackageX, Trophy, Users2, ClipboardList, Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TiltCard } from '../components/ui';
import { tr } from '../lib/i18n';
import { STORE_TYPES } from '../lib/storeTypes';

function useAnalytics() {
  const { sales, expenses, products, staff, vatRate } = useApp();
  return useMemo(() => {
    const completed = sales.filter((s) => s.status === 'completed');
    const revenue = completed.reduce((a, s) => a + s.total, 0);
    const cogs = completed.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.cost * l.qty, 0), 0);
    const totalExpenses = expenses.reduce((a, e) => a + e.amount, 0);
    const netProfit = revenue - cogs - totalExpenses - revenue * (vatRate / 100) * 0;

    // last 14 days series
    const days: { day: string; revenue: number; profit: number; expenses: number }[] = [];
    for (let d = 13; d >= 0; d--) {
      const dt = new Date(2026, 11, 8 - d);
      const daySales = completed.filter((s) => new Date(s.date).toDateString() === dt.toDateString());
      const dayRev = daySales.reduce((a, s) => a + s.subtotal - s.discount, 0);
      const dayCost = daySales.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.cost * l.qty, 0), 0);
      days.push({
        day: dt.toLocaleDateString('en', { weekday: 'short' }),
        revenue: Math.round(dayRev),
        profit: Math.round(dayRev - dayCost),
        expenses: Math.round(dayRev * 0.18),
      });
    }

    // top products
    const soldMap = new Map<string, { name: string; qty: number; rev: number }>();
    completed.forEach((s) => s.lines.forEach((l) => {
      const cur = soldMap.get(l.productId) ?? { name: l.name, qty: 0, rev: 0 };
      cur.qty += l.qty; cur.rev += l.price * l.qty;
      soldMap.set(l.productId, cur);
    }));
    const top = [...soldMap.values()].sort((a, b) => b.rev - a.rev).slice(0, 6);

    // peak hours
    const hours = Array.from({ length: 14 }, (_, i) => ({ hour: `${i + 10}`, sales: 0 }));
    completed.forEach((s) => {
      const idx = s.hour - 10;
      if (idx >= 0 && idx < 14) hours[idx].sales += s.total;
    });

    // cashiers
    const cashiers = staff.filter((u) => u.role === 'cashier').map((u) => ({
      name: u.name.split('|')[0].trim(), sales: completed.filter((s) => s.cashierId === u.id).reduce((a, s) => a + s.total, 0) || u.sales,
    }));

    const lowStock = products.filter((p) => p.stock <= p.reorderLevel);
    const today = completed.filter((s) => new Date(s.date).toDateString() === new Date().toDateString());
    const todayRev = today.reduce((a, s) => a + s.total, 0);

    return {
      revenue, netProfit, totalExpenses, days, top, hours, cashiers, lowStock, todayRev,
      transactions: completed.length,
      avgBasket: completed.length ? revenue / completed.length : 0,
      margin: revenue ? ((revenue - cogs) / revenue) * 100 : 0,
      cogs,
    };
  }, [sales, expenses, products, staff, vatRate]);
}

const NEON_COLORS = ['#00F0FF', '#7000FF', '#00FFA3', '#FFB800', '#FF4D6D', '#4DA6FF'];

export default function Dashboard() {
  const { lang, fmt, storeType, products, staff } = useApp();
  const a = useAnalytics();
  const cfg = STORE_TYPES.find((s) => s.id === storeType) ?? STORE_TYPES[0];

  const kpis = useMemo(() => {
    const list: { key: string; label: string; value: string; icon: React.ElementType; trend?: string; up?: boolean }[] = [
      { key: 'revenue', label: tr('revenue', lang), value: fmt(a.revenue, 0), icon: TrendingUp, trend: '+12.4%', up: true },
      { key: 'profit', label: tr('netProfit', lang), value: fmt(Math.max(0, a.netProfit), 0), icon: TrendingDown, trend: '+8.1%', up: true },
      { key: 'transactions', label: tr('transactions', lang), value: a.transactions.toLocaleString(), icon: Receipt, trend: '+5.7%', up: true },
    ];
    if (storeType === 'pharmacy') {
      const expiring = products.filter((p) => p.expiry && p.expiry < '2027-01-01').length;
      list.push({ key: 'expiry', label: tr('expiryAlerts', lang), value: String(expiring), icon: AlertTriangle, trend: expiring > 0 ? '!' : undefined, up: false });
      list.push({ key: 'presc', label: tr('prescriptions', lang), value: String(products.filter((p) => p.prescription).length), icon: ClipboardList, up: true });
    }
    if (storeType === 'electronics') {
      list.push({ key: 'warranty', label: tr('warranty', lang), value: String(products.filter((p) => p.warrantyMonths).length * 7), icon: Package, trend: '+3', up: true });
      list.push({ key: 'delivery', label: tr('deliveryOrders', lang), value: '3', icon: Truck, trend: '+1', up: true });
    }
    if (storeType === 'mobile') {
      list.push({ key: 'repairs', label: tr('repairs', lang), value: '12', icon: Wrench, trend: '+2', up: true });
      list.push({ key: 'imei', label: lang === 'ar' ? 'أجهزة IMEI مسجلة' : 'IMEI Registered Devices', value: String(products.reduce((s, p) => s + p.variants.filter((v) => v.imei).length, 0)), icon: Package, up: true });
    }
    if (storeType === 'clothing' || storeType === 'shoes') {
      const seasons = new Set(products.map((p) => p.season).filter(Boolean));
      list.push({ key: 'seasonal', label: lang === 'ar' ? 'مجموعات الموسم' : 'Season Collections', value: `${seasons.size}`, icon: CalendarClock, up: true });
      const sized = products.reduce((s, p) => s + p.variants.length, 0);
      list.push({ key: 'sizes', label: lang === 'ar' ? 'متغيرات المقاسات' : 'Size Variants', value: String(sized), icon: Package, up: true });
    }
    list.push({ key: 'low', label: tr('lowStock', lang), value: String(a.lowStock.length), icon: PackageX, trend: a.lowStock.length > 3 ? '!' : undefined, up: false });
    return list;
  }, [a, lang, fmt, storeType, products]);

  const hourHeat = Math.max(...a.hours.map((h) => h.sales), 1);

  return (
    <div className="space-y-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-4">
        {kpis.map((k, i) => (
          <motion.div key={k.key} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <TiltCard className="glass glass-hover rounded-2xl p-5">
              <div className="flex items-start justify-between">
                <div className="accent-soft flex h-11 w-11 items-center justify-center rounded-xl border accent-border">
                  <k.icon size={20} className="accent-text" />
                </div>
                {k.trend && (
                  <span className={`font-num rounded-lg px-2 py-0.5 text-[11px] font-bold ${k.trend === '!' ? 'bg-amber-500/15 text-amber-300' : k.up ? 'bg-emerald-500/12 text-emerald-300' : 'bg-rose-500/12 text-rose-300'}`}>
                    {k.trend === '!' ? '!' : `${k.up ? '+' : ''}${k.trend}`}
                  </span>
                )}
              </div>
              <div className="font-num mt-4 text-2xl font-black tracking-tight">{k.value}</div>
              <div className="mt-1 text-xs font-bold text-white/45">{k.label}</div>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      {/* charts row */}
      <div className="grid gap-4 xl:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass rounded-2xl p-5 xl:col-span-2">
          <h3 className="mb-4 text-sm font-black">{tr('revenueTrend', lang)} — {tr('profitVsExpenses', lang)}</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={a.days}>
              <defs>
                <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gProf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7000FF" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#7000FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.35)" fontSize={11} />
              <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} />
              <Tooltip
                contentStyle={{ background: 'rgba(16,19,28,0.95)', border: '1px solid rgba(var(--accent),0.3)', borderRadius: 12, fontFamily: 'Plus Jakarta Sans' }}
                labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
              />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="rgb(var(--accent))" strokeWidth={2.5} fill="url(#gRev)" />
              <Area type="monotone" dataKey="profit" name="Profit" stroke="#7000FF" strokeWidth={2} fill="url(#gProf)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass rounded-2xl p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-black"><Trophy size={15} className="accent-text" /> {tr('topProducts', lang)}</h3>
          <div className="space-y-3">
            {a.top.map((p, i) => (
              <motion.div key={p.name} initial={{ opacity: 0, x: lang === 'ar' ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.06 }}
                className="flex items-center gap-3">
                <div className={`font-num flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black ${i === 0 ? 'gradient-accent text-white' : 'bg-white/6 text-white/60'}`}>{i + 1}</div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold">{p.name}</div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/6">
                    <motion.div className="h-full rounded-full accent-bg"
                      initial={{ width: 0 }} animate={{ width: `${(p.rev / a.top[0].rev) * 100}%` }}
                      transition={{ delay: 0.3 + i * 0.06, duration: 0.7 }} />
                  </div>
                </div>
                <div className="font-num shrink-0 text-[11px] font-bold text-white/60">{fmt(p.rev, 0)}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* second row */}
      <div className="grid gap-4 xl:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass rounded-2xl p-5">
          <h3 className="mb-4 text-sm font-black">{tr('peakHours', lang)}</h3>
          <div className="flex h-40 items-end gap-1.5">
            {a.hours.map((h, i) => (
              <div key={i} className="group relative flex-1">
                <motion.div
                  className="w-full rounded-t-md transition-colors"
                  style={{ background: `rgba(var(--accent), ${0.25 + (h.sales / hourHeat) * 0.75})` }}
                  initial={{ height: 0 }} animate={{ height: `${Math.max(6, (h.sales / hourHeat) * 140)}px` }}
                  transition={{ delay: i * 0.04 }}
                />
                <div className="font-num mt-1 text-center text-[9px] text-white/35">{h.hour}</div>
                <div className="glass-strong pointer-events-none absolute -top-9 start-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg px-2 py-1 text-[10px] opacity-0 transition group-hover:opacity-100">
                  {fmt(h.sales, 0)}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass rounded-2xl p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-black"><Users2 size={15} className="accent-text" /> {tr('cashierPerf', lang)}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadialBarChart innerRadius="35%" outerRadius="95%" data={a.cashiers.map((c, i) => ({ ...c, fill: NEON_COLORS[i] }))} startAngle={90} endAngle={-270}>
              <RadialBar background={{ fill: 'rgba(255,255,255,0.05)' }} dataKey="sales" cornerRadius={8} />
              <Tooltip contentStyle={{ background: 'rgba(16,19,28,0.95)', border: '1px solid rgba(var(--accent),0.3)', borderRadius: 12 }} />
              <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fill="rgba(255,255,255,0.7)" fontSize={11} fontWeight="bold">
                {a.cashiers.length} {lang === 'ar' ? 'كاشير' : 'Cashiers'}
              </text>
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1">
            {a.cashiers.map((c, i) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-white/70">
                  <span className="h-2 w-2 rounded-full" style={{ background: NEON_COLORS[i] }} />{c.name}
                </span>
                <span className="font-num font-bold text-white/50">{fmt(c.sales, 0)}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass rounded-2xl p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-black"><AlertTriangle size={15} className="text-amber-300" /> {tr('lowStock', lang)}</h3>
          {a.lowStock.length === 0 ? (
            <p className="py-8 text-center text-sm text-white/35">{lang === 'ar' ? 'المخزون بحالة جيدة' : 'Stock levels are healthy'}</p>
          ) : (
            <div className="space-y-2.5">
              {a.lowStock.slice(0, 6).map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, x: lang === 'ar' ? 16 : -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.05 }}
                  className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/6 px-3 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{lang === 'ar' ? p.name : p.nameEn}</div>
                    <div className="font-num text-[10px] text-white/40">{p.sku}</div>
                  </div>
                  <span className="font-num shrink-0 rounded-lg bg-amber-500/15 px-2 py-1 text-[11px] font-black text-amber-300">
                    {p.stock} / {p.reorderLevel}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
