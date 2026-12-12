import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, ScanBarcode, Boxes, Calculator, Users, Settings, Globe,
  LogOut, Menu, X, ShieldCheck, Building2, Wrench, Truck, CalendarDays,
  Heart, Tag, ClipboardList, TriangleAlert, LayoutGrid, PanelRightClose, PanelRightOpen, Coins, Info,
  Moon, Sun, Lock,
} from 'lucide-react';
import type { Lang } from '../lib/types';
import { useApp } from '../context/AppContext';
import { CURRENCIES, STORE_TYPES, ROLE_LABELS } from '../lib/storeTypes';
import ClockCalendar from '../components/ClockCalendar';
import { Modal } from '../components/ui';
import DesignerPanel from './DesignerPanel';

const SECTION_ICONS: Record<string, React.ElementType> = {
  scan: ScanBarcode, boxes: Boxes, calc: Calculator, users: Users, settings: Settings,
  wrench: Wrench, truck: Truck, shield: ShieldCheck, repeat: Boxes, calendar: CalendarDays,
  heart: Heart, tag: Tag, clipboard: ClipboardList, alert: TriangleAlert,
};

export default function Shell({ page, setPage, children }: {
  page: string; setPage: (p: string) => void; children: React.ReactNode;
}) {
  const { lang, setLang, currency, setCurrency, storeType, setStoreType, role, setRole, branches, branchId, setBranchId, fmt, sales, vatRate, theme, setTheme, canAccess } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [designerOpen, setDesignerOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const lastScroll = useRef(0);
  const ar = lang === 'ar';
  const cfg = STORE_TYPES.find((s) => s.id === storeType) ?? STORE_TYPES[0];
  const today = sales.filter((s) => new Date(s.date).toDateString() === new Date().toDateString());
  const todayTotal = today.reduce((a, s) => a + s.total, 0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHeaderHidden(y > lastScroll.current && y > 90);
      lastScroll.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const mainNav = [
    { id: 'dashboard', icon: LayoutDashboard, label: ar ? 'لوحة التحكم الشاملة' : 'Master Dashboard' },
    { id: 'sections', icon: LayoutGrid, label: ar ? 'أقسام المتجر' : 'Store Sections' },
    { id: 'pos', icon: ScanBarcode, label: ar ? 'نقطة البيع' : 'POS' },
    { id: 'inventory', icon: Boxes, label: ar ? 'المخزون والمنتجات' : 'Inventory' },
    { id: 'accounting', icon: Calculator, label: ar ? 'المحاسبة والمالية' : 'Accounting' },
    { id: 'staff', icon: Users, label: ar ? 'الموظفون والأدوار' : 'Staff & Roles' },
    { id: 'settings', icon: Settings, label: ar ? 'الإعدادات' : 'Settings' },
  ].filter((item) => canAccess(item.id));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className={`flex items-center gap-3 py-4 ${sidebarCollapsed ? 'justify-center px-2' : 'px-5'}`}>
        <div className="gradient-accent flex h-10 w-10 items-center justify-center rounded-xl">
          <ShieldCheck size={20} className="text-white" />
        </div>
        {!sidebarCollapsed && <div className="min-w-0">
          <div className="font-num text-sm font-black tracking-tight"><span className="neon-outline">3ASEM-ERP</span></div>
          <div className="truncate text-[11px] font-bold text-white/50">{cfg.name[ar ? 'ar' : 'en']}</div>
        </div>}
      </div>

      <nav className={`mt-1 flex-1 space-y-0.5 overflow-y-auto pb-4 ${sidebarCollapsed ? 'px-2' : 'px-3'}`}>
        {mainNav.map((item, i) => {
          const active = page === item.id;
          return (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, x: ar ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => { setPage(item.id); setMobileOpen(false); }}
              className={`relative flex w-full items-center rounded-xl py-2.5 text-[13px] font-bold transition-all ${sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-4'} ${
                active ? 'accent-text' : 'text-white/55 hover:bg-white/5 hover:text-white'
              }`}
            >
              {active && <motion.div layoutId="navpill" className="absolute inset-0 rounded-xl accent-soft border accent-border" />}
              <item.icon size={18} className="relative z-10" />
              {!sidebarCollapsed && <span className="relative z-10">{item.label}</span>}
            </motion.button>
          );
        })}

        {/* specialized sections quick links */}
        {!sidebarCollapsed && <div className="px-2 pb-1 pt-4 text-[10px] font-black text-white/30">{ar ? 'أقسام خاصة بمجالك' : 'Industry Sections'}</div>}
        {cfg.sections.filter((s) => !['pos', 'inventory', 'accounting', 'staff', 'settings'].includes(s.id)).map((s, i) => {
          const Icon = SECTION_ICONS[s.icon] ?? LayoutGrid;
          const pid = `sec-${s.id}`;
          return (
            <button key={s.id} onClick={() => { setPage(pid); setMobileOpen(false); }}
              className={`flex w-full items-center rounded-xl py-2 text-xs font-bold transition-all ${sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-4'} ${page === pid ? 'accent-text' : 'text-white/45 hover:bg-white/5 hover:text-white/80'}`} title={s.name[ar ? 'ar' : 'en']}>
              <Icon size={15} />
              {!sidebarCollapsed && <span className="truncate">{s.name[ar ? 'ar' : 'en']}</span>}
            </button>
          );
        })}
        <button onClick={() => setAboutOpen(true)} title={ar ? 'عن المصمم' : 'About the designer'}
          className={`mt-2 flex w-full items-center rounded-xl py-2 text-xs font-bold text-white/45 transition hover:bg-white/5 hover:text-white/80 ${sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-4'}`}>
          <Info size={15} /> {!sidebarCollapsed && (ar ? 'عن المصمم' : 'About the designer')}
        </button>
      </nav>

      <div className={sidebarCollapsed ? 'p-2' : 'p-4'}>
        <div className="glass rounded-2xl p-3 text-center" title={ar ? 'مبيعات اليوم' : "Today's Sales"}>
          <div className="text-[10px] font-bold text-white/45">{sidebarCollapsed ? <Coins size={15} className="mx-auto" /> : (ar ? 'مبيعات اليوم' : "Today's Sales")}</div>
          {!sidebarCollapsed && <><div className="font-num mt-1 text-lg font-black accent-text">{fmt(todayTotal)}</div><div className="font-num mt-0.5 text-[10px] text-white/40">{today.length} {ar ? 'فاتورة' : 'invoices'}</div></>}
        </div>
        <button onClick={() => setDesignerOpen(true)} title={ar ? 'لوحة المصمم (رمز سري)' : 'Designer panel (passcode)'}
          className={`mt-2 flex w-full items-center rounded-xl py-2.5 text-xs font-bold text-white/45 transition hover:bg-white/5 hover:text-rose-300 ${sidebarCollapsed ? 'justify-center' : 'gap-2 px-3'}`}>
          <Lock size={14} /> {!sidebarCollapsed && (ar ? 'لوحة المصمم' : 'Designer Panel')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-obsidian-950" dir={ar ? 'rtl' : 'ltr'}>
      <div className="orb h-[420px] w-[420px] bg-neon-cyan" style={{ top: '-160px', insetInlineEnd: '-120px' }} />
      <div className="orb h-[380px] w-[380px] bg-neon-violet" style={{ bottom: '-140px', insetInlineStart: '-120px' }} />

      <aside className={`fixed inset-y-0 z-40 hidden border-e border-white/8 bg-obsidian-900/70 backdrop-blur-xl lg:block ${sidebarCollapsed ? 'w-16' : 'w-64'}`}  style={{ insetInlineStart: 0 }}>
        {sidebar}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
            <motion.aside className="fixed inset-y-0 z-50 w-72 bg-obsidian-900/95 backdrop-blur-xl lg:hidden" style={{ insetInlineStart: 0 }}
              initial={{ x: ar ? 300 : -300 }} animate={{ x: 0 }} exit={{ x: ar ? 300 : -300 }}>
              <button onClick={() => setMobileOpen(false)} className="absolute top-4 end-4 text-white/50"><X size={20} /></button>
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className={`relative z-10 flex min-h-screen flex-col ${sidebarCollapsed ? 'lg:ms-16' : 'lg:ms-64'}`}>
        <motion.header
          className="sticky top-0 z-30 border-b border-white/8 bg-obsidian-950/80 backdrop-blur-xl"
          animate={{ y: headerHidden ? -72 : 0, opacity: headerHidden ? 0.6 : 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div className="flex items-center gap-1 px-2 py-1.5 md:gap-1.5 md:px-4 md:py-2">
            <button className="glass rounded-lg p-1.5 lg:hidden" onClick={() => { setMobileOpen(true); setSidebarCollapsed(false); }} title={ar ? 'فتح القائمة' : 'Open menu'}><Menu size={16} /></button>
            <button className="glass rounded-lg p-1.5" onClick={() => setSidebarCollapsed((v) => !v)} title={sidebarCollapsed ? (ar ? 'إظهار القائمة' : 'Show menu') : (ar ? 'إخفاء القائمة' : 'Hide menu')}>
              {sidebarCollapsed ? <PanelRightOpen size={16} /> : <PanelRightClose size={16} />}
            </button>

            <div className="hidden items-center gap-2 md:flex">
              <Building2 size={16} className="text-white/40" />
              <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="input-glass !w-auto !max-w-36 !py-1 text-xs font-bold">
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>

            <ClockCalendar />

            <div className="flex-1" />

            <button onClick={() => setTheme(theme === 'night' ? 'day' : 'night')}
              className="glass rounded-lg p-2 transition hover:accent-border"
              title={theme === 'night' ? (ar ? 'الوضع النهاري' : 'Day mode') : (ar ? 'الوضع الليلي' : 'Night mode')}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.25 }} className="block">
                  {theme === 'night' ? <Sun size={15} className="text-amber-300" /> : <Moon size={15} className="accent-text" />}
                </motion.span>
              </AnimatePresence>
            </button>

            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="input-glass !w-auto !py-1 text-xs font-bold" title={ar ? 'العملة' : 'Currency'}>
              {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
            </select>

            <div className="hidden items-center gap-2 md:flex">
              <ShieldCheck size={16} className="text-white/40" />
              <select value={role} onChange={(e) => setRole(e.target.value)} className="input-glass !w-auto !max-w-28 !py-1 text-xs font-bold">
                {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v[ar ? 'ar' : 'en']}</option>)}
              </select>
            </div>

            <button onClick={() => setLang(ar ? 'en' : 'ar' as Lang)}
              className="glass flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition hover:accent-border" title={ar ? 'تغيير اللغة' : 'Change language'}>
              <Globe size={15} /> {ar ? 'EN' : 'ع'}
            </button>

            <button onClick={() => setDesignerOpen(true)}
              className="glass flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white/70 transition hover:accent-border" title={ar ? 'لوحة المصمم' : 'Designer panel'}>
              <Lock size={15} /> <span className="hidden sm:inline">{ar ? 'المصمم' : 'Designer'}</span>
            </button>
          </div>
        </motion.header>

        <main className="relative flex-1 px-4 py-6 md:px-6 md:py-8">{children}</main>

      </div>
      <DesignerPanel open={designerOpen} onClose={() => setDesignerOpen(false)} allowStoreSwitch />
      <Modal open={aboutOpen} onClose={() => setAboutOpen(false)} title={ar ? 'عن المصمم' : 'About the Designer'}>        <div className="space-y-4 text-center">
          <div className="gradient-accent mx-auto flex h-16 w-16 items-center justify-center rounded-3xl font-num text-xl font-black text-white">3K</div>
          <p className="text-sm leading-7 text-white/65">{ar ? 'عاصم كوتا — مصمم ومطور حلول تجارية رقمية، يبني تجارب تشغيلية ذكية تجمع بين جمال الواجهة وقوة الإدارة.' : '3asem Kota — designer and developer of digital business solutions, blending refined interfaces with powerful operations.'}</p>
          <div className="font-num text-xs text-white/35">3ASEM-ERP · 2027</div>
        </div>
      </Modal>
    </div>
  );
}
