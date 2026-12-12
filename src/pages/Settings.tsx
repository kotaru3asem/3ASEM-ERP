import { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Percent, Coins, FileText, Database, Check, Store, Palette, RotateCcw, Copy, Printer, Usb, Bluetooth, Wifi } from 'lucide-react';
import { useApp, THEME_PRESETS } from '../context/AppContext';
import { NeonButton, Badge, Field } from '../components/ui';
import { tr } from '../lib/i18n';
import { CURRENCIES, STORE_TYPES } from '../lib/storeTypes';
import type { StoreTypeId } from '../lib/types';

function PrinterSetup({ lang, toast }: { lang: 'ar' | 'en'; toast: (m: string, k?: 'success' | 'info' | 'error') => void }) {
  const ar = lang === 'ar';
  const [connected, setConnected] = useState<string | null>(null);
  const channels = [
    { id: 'ble', label: ar ? 'BLE (طاقة منخفضة)' : 'BLE (Low Energy)', icon: Bluetooth },
    { id: 'bt', label: ar ? 'بلوتوث كلاسيكي' : 'Classic Bluetooth', icon: Bluetooth },
    { id: 'wifi', label: ar ? 'واي فاي / شبكة' : 'Wi-Fi / Network', icon: Wifi },
    { id: 'usb', label: ar ? 'سلكي USB' : 'Wired USB', icon: Usb },
  ];
  return (
    <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">
      {channels.map((c) => {
        const on = connected === c.id;
        return (
          <button key={c.id} onClick={() => { setConnected(on ? null : c.id); toast(ar ? (on ? 'تم فصل الطابعة' : 'تم ربط الطابعة') : (on ? 'Printer disconnected' : 'Printer connected')); }}
            className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-xs font-bold transition ${on ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/55 border-white/10 hover:bg-white/8'}`}>
            <c.icon size={22} />
            {c.label}
            <span className={`rounded-lg px-2 py-0.5 text-[10px] ${on ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/8 text-white/40'}`}>
              {on ? (ar ? 'متصل' : 'Connected') : (ar ? 'ربط' : 'Connect')}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function SettingsPage() {
  const { lang, vatRate, setVatRate, currency, setCurrency, storeType, setStoreType, branches, toast, sales, products, themeAccent, setThemeAccent, resetStoreData, copyStoreData } = useApp();
  const [options, setOptions] = useState<Record<string, boolean>>({ barcode: true, reorder: true, service: true, delivery: true, matrix: true, prescription: true });
  const [storeName, setStoreName] = useState('3ASEM Store');
  const toggle = (key: string) => setOptions((current) => ({ ...current, [key]: !current[key] }));
  const ar = lang === 'ar';
  const optionKeys = storeType === 'pharmacy'
    ? [{ key: 'prescription', label: tr('prescriptionControl', lang) }, { key: 'reorder', label: tr('autoReorder', lang) }, { key: 'barcode', label: tr('barcodeMode', lang) }]
    : storeType === 'electronics'
      ? [{ key: 'delivery', label: tr('installationTracking', lang) }, { key: 'service', label: tr('serviceReminder', lang) }, { key: 'reorder', label: tr('autoReorder', lang) }]
      : storeType === 'mobile'
        ? [{ key: 'imei', label: tr('imeiControl', lang) }, { key: 'service', label: tr('serviceReminder', lang) }, { key: 'barcode', label: tr('barcodeMode', lang) }]
        : [{ key: 'matrix', label: tr('sizeMatrix', lang) }, { key: 'reorder', label: tr('autoReorder', lang) }, { key: 'barcode', label: tr('barcodeMode', lang) }];

  return (
    <div className="grid gap-4 lg:grid-cols-2" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* branches */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-black"><Building2 size={16} className="accent-text" /> {tr('branches', lang)}</h3>
        <div className="space-y-2">
          {branches.map((b) => (
            <div key={b.id} className="glass flex items-center justify-between rounded-xl p-3.5">
              <div>
                <div className="text-sm font-bold">{b.name}</div>
                <div className="text-[11px] text-white/40">{b.city}</div>
              </div>
              <Badge tone="success">{lang === 'ar' ? 'نشط' : 'Active'}</Badge>
            </div>
          ))}
        </div>
      </motion.div>

      {/* tax & currency */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="glass rounded-2xl p-6">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-black"><Percent size={16} className="accent-text" /> {tr('vatRate', lang)} & {tr('currency', lang)}</h3>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-white/60">{tr('vatRate', lang)}</span>
          <input type="number" min={0} max={100} value={vatRate} onChange={(e) => setVatRate(Math.max(0, Math.min(100, Number(e.target.value))))} className="input-glass font-num" />
        </label>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {CURRENCIES.map((c) => (
            <button key={c.code} onClick={() => setCurrency(c.code)}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-bold transition ${currency === c.code ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/60 border-white/10 hover:bg-white/8'}`}>
              <span className="text-xs">{c[lang === 'ar' ? 'ar' : 'code']}</span>
              <span className="font-num text-xs">{c.code}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* reset / copy store data */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="glass rounded-2xl p-6">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-black"><RotateCcw size={16} className="accent-text" /> {lang === 'ar' ? 'إدارة بيانات المتجر' : 'Store Data Management'}</h3>
        <p className="mb-4 text-xs text-white/45">{lang === 'ar' ? 'جهّز المتجر للعمل الفعلي: صفّر النماذج التجريبية أو انسخ بيانات متجر آخر.' : 'Prepare the store for live work: reset demo data or copy from another store.'}</p>
        <div className="flex flex-wrap gap-2">
          <NeonButton variant="danger" onClick={() => { resetStoreData(); toast(lang === 'ar' ? 'تم تصفير البيانات إلى النماذج التجريبية' : 'Data reset to demo seeds'); }}>
            <RotateCcw size={14} /> {lang === 'ar' ? 'تصفير كل البيانات' : 'Reset all data'}
          </NeonButton>
          <NeonButton variant="ghost" onClick={() => { copyStoreData(); toast(lang === 'ar' ? 'تم نسخ بيانات المتجر' : 'Store data copied'); }}>
            <Copy size={14} /> {lang === 'ar' ? 'نسخ بيانات هذا المتجر' : 'Copy this store data'}
          </NeonButton>
        </div>
      </motion.div>

      {/* printer integration */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="glass rounded-2xl p-6 lg:col-span-2">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-black"><Printer size={16} className="accent-text" /> {lang === 'ar' ? 'ربط الطابعات' : 'Printer Integration'}</h3>
        <p className="mb-4 text-xs text-white/45">{lang === 'ar' ? 'اربط طابعة الفواتير والباركود بأي طريقة متاحة في متجرك.' : 'Connect receipt & barcode printers via any available channel.'}</p>
        <PrinterSetup lang={lang} toast={toast} />
      </motion.div>

      {/* color theme picker */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6 lg:col-span-2">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-black"><Palette size={16} className="accent-text" /> {lang === 'ar' ? 'منتقي ألوان النيون' : 'Neon Color Picker'}</h3>
        <p className="mb-4 text-xs text-white/45">{lang === 'ar' ? 'اضبط لون الزجاج النيوني وحدود البطاقات حسب ذوقك.' : 'Fine-tune your neon glass accents and card borders.'}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
          {THEME_PRESETS.map((p) => {
            const active = themeAccent?.accent === p.accent;
            return (
              <button key={p.id} onClick={() => { setThemeAccent({ accent: p.accent, accent2: p.accent2 }); toast(lang === 'ar' ? `تم تطبيق ${p.name.ar}` : `${p.name.en} applied`); }}
                className={`rounded-xl border p-3 text-center text-xs font-bold transition ${active ? 'border-white/40' : 'border-white/10 hover:border-white/25'}`}>
                <span className="mx-auto mb-2 block h-7 w-7 rounded-full" style={{ background: `linear-gradient(135deg, rgb(${p.accent}), rgb(${p.accent2}))` }} />
                {p.name[lang === 'ar' ? 'ar' : 'en']}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* store-specific controls */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="glass rounded-2xl p-6 lg:col-span-2">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-black"><Store size={16} className="accent-text" /> {tr('storeConfig', lang)} — {STORE_TYPES.find((s) => s.id === storeType)?.name[lang]}</h3>
        <p className="mb-4 text-xs text-white/45">{ar ? 'تحكم في طريقة تشغيل الأقسام الخاصة بهذا المتجر.' : 'Control the operating behavior of this store system.'}</p>
        <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
          <Field label={ar ? 'اسم المتجر الظاهر في الفواتير' : 'Store name on receipts'}>
            <input className="input-glass" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
          </Field>
          <div className="grid gap-2 sm:grid-cols-3">
            {optionKeys.map((option) => (
              <button key={option.key} onClick={() => toggle(option.key)} className={`flex items-center justify-between rounded-xl border px-3 py-3 text-start text-xs font-bold transition ${options[option.key] ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/55 border-white/10'}`}>
                <span>{option.label}</span><span className={`h-2 w-2 rounded-full ${options[option.key] ? 'accent-bg' : 'bg-white/20'}`} />
              </button>
            ))}
          </div>
        </div>
        <NeonButton className="mt-4" onClick={() => toast(ar ? 'تم حفظ إعدادات المتجر' : 'Store settings saved')}><Check size={14} /> {tr('saveChanges', lang)}</NeonButton>
      </motion.div>

      {/* receipt template */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} className="glass rounded-2xl p-6">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-black"><FileText size={16} className="accent-text" /> {tr('receiptTemplate', lang)}</h3>
        <div className="grid grid-cols-2 gap-3">
          {(['thermal', 'a4'] as const).map((tpl) => (
            <div key={tpl} className={`glass rounded-xl p-4 text-center ${tpl === 'thermal' ? 'accent-border border' : ''}`}>
              <div className={`mx-auto rounded-md ${tpl === 'thermal' ? 'h-24 w-12' : 'h-24 w-20'} border border-white/20 bg-white/5`} />
              <div className="mt-2 text-xs font-bold">{tr(tpl, lang)}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* designer */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="glass rounded-2xl p-6">
        <h3 className="mb-3 text-sm font-black">{ar ? 'عن المصمم' : 'About the Designer'}</h3>
        <div className="flex items-center gap-3">
          <div className="gradient-accent flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-num font-black text-white">3K</div>
          <p className="text-xs leading-6 text-white/55">{tr('designerBio', lang)}</p>
        </div>
      </motion.div>

      {/* store type re-configuration removed: merchants are locked to their store; only the designer can switch */}
    </div>
  );
}
