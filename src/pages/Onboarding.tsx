import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Smartphone, Tv, Shirt, Footprints, Pill, Check, Globe, Sparkles, Zap, Layers, ShieldCheck,
  Download, ScanBarcode, Sun, Moon, Lock,
} from 'lucide-react';
import type { StoreTypeId } from '../lib/types';
import { STORE_TYPES } from '../lib/storeTypes';
import { NeonButton, Modal } from '../components/ui';
import ClockCalendar from '../components/ClockCalendar';
import { useApp } from '../context/AppContext';
import DesignerPanel from './DesignerPanel';

const ICONS: Record<StoreTypeId, React.ElementType> = {
  mobile: Smartphone,
  electronics: Tv,
  clothing: Shirt,
  shoes: Footprints,
  pharmacy: Pill,
};

export default function Onboarding() {
  const { lang, setLang, setStoreType, toast, disabledStores, theme, setTheme, appTexts } = useApp();
  const [selected, setSelected] = useState<StoreTypeId | null>(null);
  const [designerOpen, setDesignerOpen] = useState(false);
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const ar = lang === 'ar';
  const copy = (key: string, arabic: string, english: string) => appTexts[`${key}-${ar ? 'ar' : 'en'}`] || (ar ? arabic : english);
  const available = STORE_TYPES.filter((s) => !disabledStores.includes(s.id));

  const enter = () => {
    if (!selected) return;
    setStoreType(selected);
    toast(ar ? 'تم تجهيز النظام بالكامل حسب نوع متجرك' : 'System fully configured for your store type');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-obsidian-950" dir={ar ? 'rtl' : 'ltr'}>
      <div className="orb h-[520px] w-[520px] bg-neon-cyan" style={{ top: '-160px', insetInlineStart: '-140px' }} />
      <div className="orb h-[460px] w-[460px] bg-neon-violet" style={{ bottom: '-140px', insetInlineEnd: '-120px' }} />
      <div className="orb h-[320px] w-[320px] bg-neon-emerald" style={{ top: '42%', insetInlineStart: '58%' }} />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-6">
        {/* header */}
        <div className="flex items-center justify-between">
          <motion.div initial={{ opacity: 0, x: ar ? 24 : -24 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
            <div className="gradient-accent flex h-12 w-12 items-center justify-center rounded-2xl shadow-neon-cyan">
              <Sparkles size={24} className="text-white" />
            </div>
            <div>
              <div className="font-num text-xl font-black tracking-tight">
                <span className="neon-outline">{copy('appName', '3ASEM-ERP', '3ASEM-ERP')}</span>
              </div>
              <div className="text-xs text-white/45">{copy('tagline', 'نظام إدارة المتاجر والمبيعات المتكامل', 'Unified Retail Management Suite')}</div>
            </div>
          </motion.div>
          <div className="flex items-center gap-2">
            <ClockCalendar />
            <button onClick={() => setTheme(theme === 'night' ? 'day' : 'night')}
              className="glass rounded-xl p-2.5 text-white/80 transition hover:accent-border"
              title={theme === 'night' ? (ar ? 'الوضع النهاري' : 'Day mode') : (ar ? 'الوضع الليلي' : 'Night mode')}>
              {theme === 'night' ? <Sun size={16} className="text-amber-300" /> : <Moon size={16} className="accent-text" />}
            </button>
            <button onClick={() => setLang(ar ? 'en' : 'ar')}
              className="glass flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white/80 transition hover:accent-border">
              <Globe size={16} /> {ar ? 'English' : 'العربية'}
            </button>
          </div>
        </div>

        {/* hero heading */}
        <div className="mt-12 text-center">
          <motion.h1 initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-4xl font-black md:text-6xl">
            <span className="text-gradient">{copy('welcome', 'مرحباً بك في عاصم', 'Welcome to 3ASEM')}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mx-auto mt-4 max-w-2xl text-base text-white/55 md:text-lg">
            {copy('intro', 'اختر نوع محل التجاري، وسينبني النظام كاملاً من حوله: داشبورد شامل، نقطة بيع ذكية، مخزون، محاسبة، موظفون، وأقسام خاصة بمجالك.', 'Pick your store type and the system builds itself around it: full dashboard, smart POS, inventory, accounting, staff and industry sections.')}
          </motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold text-white/45">
            <span className="glass rounded-full px-3 py-1"><Layers size={11} className="inline accent-text" /> {copy('storesBadge', '5 أنواع محلات', '5 store types')}</span>
            <span className="glass rounded-full px-3 py-1"><Zap size={11} className="inline accent-text" /> {copy('setupBadge', 'تثبيت فوري للنظام', 'Instant system setup')}</span>
            <span className="glass rounded-full px-3 py-1"><ShieldCheck size={11} className="inline accent-text" /> {copy('rolesBadge', 'صلاحيات وأدوار', 'Roles & permissions')}</span>
          </motion.div>
        </div>

        {/* quick access icons: download · barcode · designer */}
        <div className="mt-8 flex items-center justify-center gap-3">
          {[
            { icon: Download, label: copy('download', 'تنزيل التطبيق', 'Download App'), onClick: () => setDownloadOpen(true) },
            { icon: ScanBarcode, label: copy('barcode', 'باركود التطبيق', 'App Barcode'), onClick: () => setBarcodeOpen(true) },
            { icon: Lock, label: copy('designer', 'لوحة المصمم', 'Designer Panel'), onClick: () => setDesignerOpen(true), accent: true },
          ].map((b, i) => (
            <motion.button key={i} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.08 }}
              whileHover={{ y: -4, scale: 1.04 }} whileTap={{ scale: 0.95 }} onClick={b.onClick}
              className={`glass glass-hover flex flex-col items-center gap-1.5 rounded-2xl px-5 py-3 text-[11px] font-bold ${b.accent ? 'accent-text' : 'text-white/70'}`}>
              <b.icon size={20} />
              {b.label}
            </motion.button>
          ))}
        </div>

        {/* 3D store cards */}
        <div className="scene-3d mt-10 grid flex-1 content-start gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {available.map((cfg, i) => {
            const Icon = ICONS[cfg.id];
            const active = selected === cfg.id;
            const gradient = `linear-gradient(137deg, rgb(${cfg.accent}) 0%, rgb(${cfg.accent2}) 100%)`;
            return (
              <motion.button
                key={cfg.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 + i * 0.09 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelected(cfg.id)}
                onMouseMove={(e) => {
                  const el = e.currentTarget;
                  const r = el.getBoundingClientRect();
                  const px = (e.clientX - r.left) / r.width - 0.5;
                  const py = (e.clientY - r.top) / r.height - 0.5;
                  el.style.setProperty('--ry', `${px * 10}deg`);
                  el.style.setProperty('--rx', `${-py * 10}deg`);
                  el.style.setProperty('--tz', '14px');
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.setProperty('--ry', '0deg');
                  el.style.setProperty('--rx', '0deg');
                  el.style.setProperty('--tz', '0px');
                }}
                className="relative mx-auto flex w-full flex-col items-start justify-start text-start transition-transform duration-300"
                style={{ transform: 'perspective(1100px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateZ(var(--tz,0px))' }}
              >
                <div className="pointer-events-none absolute min-h-[300px] w-full rounded-[40px] opacity-60" style={{ background: gradient, filter: 'blur(45px)' }} />
                <div
                  className={`neon-card relative z-10 self-stretch min-h-[300px] overflow-hidden rounded-[40px] ${active ? 'shadow-[0_0_44px_rgba(var(--accent),0.35)]' : ''}`}
                  style={{ ['--c1' as string]: cfg.accent, ['--c2' as string]: cfg.accent2 }}
                >
                  <div className="flex h-full w-full flex-col p-6">
                    <div className="flex items-start justify-between">
                      <div className="text-white/90"><Icon size={32} strokeWidth={2.5} /></div>
                      {active && (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full accent-bg text-obsidian-950">
                          <Check size={16} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                    <div className="mt-auto">
                      <h3 className="mb-1 text-lg font-medium tracking-tight text-white">{cfg.name[ar ? 'ar' : 'en']}</h3>
                      <p className="text-[10px] text-white/35">{cfg.name.en}</p>
                      <p className="mt-2 text-[13px] leading-[1.6] text-gray-400 selection:bg-white/20">{cfg.tagline[ar ? 'ar' : 'en']}</p>
                      <ul className="mt-3 space-y-1.5">
                        {cfg.features.slice(0, 3).map((f, fi) => (
                          <li key={fi} className="flex items-center gap-2 text-[10px] text-white/60">
                            <span className="h-1 w-1 shrink-0 rounded-full" style={{ background: `rgb(${cfg.accent})` }} />{f[ar ? 'ar' : 'en']}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 border-t border-white/8 pt-2 text-[10px] font-bold text-white/40">
                        {cfg.sections.length} {ar ? 'أقسام متخصصة' : 'specialized sections'}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-9 flex flex-col items-center gap-3 pb-4">
          <NeonButton onClick={enter} disabled={!selected} className="px-12 py-4 text-base">
            {selected
              ? `${copy('enterApp', 'تثبيت النظام وفتح', 'Setup & open')} — ${STORE_TYPES.find((s) => s.id === selected)!.name[ar ? 'ar' : 'en']}`
              : copy('selectStore', 'اختر نوع المتجر أولاً', 'Select a store type first')}
          </NeonButton>
          <p className="text-xs text-white/35">{copy('switchLater', 'يمكنك تغيير نوع المتجر لاحقاً في أي وقت', 'You can switch store types anytime')}</p>
        </motion.div>

        {/* footer */}
        <footer className="border-t border-white/6 py-4 text-center text-xs text-white/35">
          {copy('footer', 'تصميم وتطوير 3asem Kota 2027', 'Designed & developed by 3asem Kota 2027')}
        </footer>
      </div>

      <DesignerPanel open={designerOpen} onClose={() => setDesignerOpen(false)} />

      <Modal open={downloadOpen} onClose={() => setDownloadOpen(false)} title={copy('download', 'تنزيل التطبيق', 'Download App')}>
        <div className="space-y-3 text-center">
          <Download size={36} className="mx-auto accent-text" />
          <p className="text-sm text-white/60">{copy('downloadDescription', 'امسح الرمز أو اضغط زر التنزيل لتثبيت التطبيق على جهازك.', 'Scan the code or tap download to install the app on your device.')}</p>
          <NeonButton className="mx-auto" onClick={() => toast(ar ? 'بدأ التنزيل' : 'Download started')}>{copy('downloadNow', 'تنزيل الآن', 'Download now')}</NeonButton>
        </div>
      </Modal>

      <Modal open={barcodeOpen} onClose={() => setBarcodeOpen(false)} title={copy('barcode', 'باركود التطبيق', 'App Barcode')}>
        <div className="space-y-3 text-center">
          <ScanBarcode size={36} className="mx-auto accent-text" />
          <div className="mx-auto grid h-40 w-40 grid-cols-8 gap-0.5 rounded-xl bg-white p-3">
            {Array.from({ length: 64 }).map((_, i) => (
              <span key={i} className={((i * 7 + 3) % 5 < 2 ? 'bg-gray-900' : 'bg-white')} />
            ))}
          </div>
          <p className="text-xs text-white/50">{copy('barcodeDescription', 'وجّه كاميرا الجهاز على الرمز لفتح المتجر مباشرة.', 'Point your device camera at the code to open the store.')}</p>
        </div>
      </Modal>
    </div>
  );
}
