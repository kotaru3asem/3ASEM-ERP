import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Unlock, Power, Type, Building2, Settings2, Check, X, ShieldCheck, FileArchive, FileCode2 } from 'lucide-react';
import { useApp, DESIGNER_PASSCODE } from '../context/AppContext';
import { Modal, NeonButton, Field, Badge } from '../components/ui';
import { STORE_TYPES, ROLE_LABELS } from '../lib/storeTypes';
import type { StoreTypeId, StaffUser } from '../lib/types';

type Tab = 'stores' | 'texts' | 'branches' | 'staff' | 'system';

export default function DesignerPanel({ open, onClose, allowStoreSwitch }: { open: boolean; onClose: () => void; allowStoreSwitch?: boolean }) {
  const { lang, storeType, setStoreType, disabledStores, setDisabledStores, toast, staff, setStaff, appTexts, setAppTexts } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [pass, setPass] = useState('');
  const [tab, setTab] = useState<Tab>('stores');
  const [textEdits, setTextEdits] = useState<Record<string, string>>(appTexts);
  useEffect(() => setTextEdits(appTexts), [appTexts]);
  const [branches, setBranches] = useState(STORE_TYPES.flatMap((s) => s.sections.map((sec) => ({ store: s.id, id: sec.id, name: sec.name.ar }))));
  const ar = lang === 'ar';

  const updateStaffPass = (id: string, code: string) =>
    setStaff(staff.map((u: StaffUser) => (u.id === id ? { ...u, passcode: code } : u)));

  const downloadSource = (zip: boolean) => {
    const path = zip ? '/downloads/3ASEM-ERP-source.zip' : '/downloads/3ASEM-ERP-main.tsx';
    const a = document.createElement('a');
    a.href = path;
    a.download = zip ? '3ASEM-ERP-source.zip' : '3ASEM-ERP-main.tsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(ar ? 'بدأ تنزيل الملف' : 'Download started');
  };

  const tryUnlock = () => {
    if (pass === DESIGNER_PASSCODE) { setUnlocked(true); toast(ar ? 'مرحباً أيها المصمم' : 'Welcome, Designer'); }
    else toast(ar ? 'الرمز السري خاطئ' : 'Wrong passcode', 'error');
  };

  const toggleStore = (id: StoreTypeId) => {
    const next = disabledStores.includes(id)
      ? disabledStores.filter((x) => x !== id)
      : [...disabledStores, id];
    setDisabledStores(next);
    if (storeType && next.includes(storeType)) setStoreType(null);
    toast(ar ? 'تم تحديث حالة المحل' : 'Store availability updated');
  };

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'stores', label: ar ? 'المحلات الخمسة' : 'Store Types', icon: Power },
    { id: 'texts', label: ar ? 'تعديل النصوص' : 'Edit Texts', icon: Type },
    { id: 'branches', label: ar ? 'الفروع والمحتويات' : 'Branches', icon: Building2 },
    { id: 'staff', label: ar ? 'رموز الموظفين' : 'Staff Passcodes', icon: ShieldCheck },
    { id: 'system', label: ar ? 'إعدادات شاملة' : 'System Settings', icon: Settings2 },
  ];

  return (
    <Modal open={open} onClose={onClose} title={ar ? 'لوحة تحكم المصمم' : 'Designer Control Panel'} wide>
      {!unlocked ? (
        <div className="space-y-4 py-4 text-center">
          <Lock size={40} className="mx-auto accent-text" />
          <p className="text-sm text-white/60">{ar ? 'أدخل الرمز السري للدخول' : 'Enter the secret passcode'}</p>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && tryUnlock()}
            className="input-glass mx-auto max-w-48 text-center font-num tracking-[0.4em]" placeholder="••••" dir="ltr" autoFocus />
          <NeonButton className="mx-auto" onClick={tryUnlock}><Unlock size={15} /> {ar ? 'فتح' : 'Unlock'}</NeonButton>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${tab === t.id ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/55 border-white/10 hover:bg-white/8'}`}>
                <t.icon size={13} /> {t.label}
              </button>
            ))}
          </div>

          {tab === 'stores' && (
            <div className="space-y-3">
              {allowStoreSwitch && (
                <div className="glass rounded-xl p-3">
                  <p className="mb-2 text-[11px] font-bold text-white/55">{ar ? 'التنقل السريع بين المحلات (للمصمم فقط):' : 'Quick store switching (designer only):'}</p>
                  <div className="flex flex-wrap gap-2">
                    {STORE_TYPES.filter((s) => !disabledStores.includes(s.id)).map((s) => (
                      <button key={s.id} onClick={() => { setStoreType(s.id); toast(ar ? `تم فتح ${s.name.ar}` : `Opened ${s.name.en}`); }}
                        className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold transition ${storeType === s.id ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/55 border-white/10 hover:bg-white/8'}`}>
                        {s.name.ar}
                      </button>
                    ))}
                    <button onClick={() => { setStoreType(null); onClose(); }}
                      className="rounded-lg border border-white/15 bg-white/4 px-3 py-1.5 text-[11px] font-bold text-white/60 hover:bg-white/8">
                      {ar ? 'الصفحة الرئيسية' : 'Home page'}
                    </button>
                  </div>
                </div>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
              {STORE_TYPES.map((s) => {
                const off = disabledStores.includes(s.id);
                return (
                  <div key={s.id} className={`glass flex items-center justify-between rounded-xl p-3.5 ${off ? 'opacity-50' : ''}`}>
                    <div>
                      <div className="text-sm font-black">{s.name.ar}</div>
                      <div className="font-num text-[10px] text-white/35">{s.name.en}</div>
                    </div>
                    <button onClick={() => toggleStore(s.id)}
                      className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${off ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                      {off ? (ar ? 'معطّل' : 'Disabled') : (ar ? 'مفعّل' : 'Enabled')}
                    </button>
                  </div>
                );
              })}
              </div>
            </div>
          )}

          {tab === 'texts' && (
            <div className="space-y-2.5">
              <p className="text-xs text-white/45">{ar ? 'عدّل أي نص رئيسي في التطبيق (عربي / English).' : 'Edit any primary app text (Arabic / English).'}</p>
              {[
                { key: 'appName', ar: 'اسم التطبيق', en: 'App name', def: '3ASEM-ERP' },
                { key: 'tagline', ar: 'الوصف الرئيسي', en: 'Tagline', def: 'نظام إدارة المتاجر والمبيعات المتكامل' },
                { key: 'welcome', ar: 'عنوان الترحيب', en: 'Welcome title', def: 'مرحباً بك في عاصم' },
                { key: 'intro', ar: 'نص المقدمة', en: 'Intro text', def: 'اختر نوع متجرك وسيتم تجهيز النظام حوله' },
                { key: 'storesBadge', ar: 'شارة عدد المتاجر', en: 'Store count badge', def: '5 أنواع محلات' },
                { key: 'setupBadge', ar: 'شارة التثبيت', en: 'Setup badge', def: 'تثبيت فوري للنظام' },
                { key: 'rolesBadge', ar: 'شارة الصلاحيات', en: 'Roles badge', def: 'صلاحيات وأدوار' },
                { key: 'download', ar: 'تنزيل التطبيق', en: 'Download app', def: 'تنزيل التطبيق' },
                { key: 'barcode', ar: 'باركود التطبيق', en: 'App barcode', def: 'باركود التطبيق' },
                { key: 'designer', ar: 'لوحة المصمم', en: 'Designer panel', def: 'لوحة المصمم' },
                { key: 'enterApp', ar: 'زر الدخول', en: 'Enter button', def: 'تثبيت النظام وفتح' },
                { key: 'selectStore', ar: 'اختيار المتجر', en: 'Store selection', def: 'اختر نوع المتجر أولاً' },
                { key: 'switchLater', ar: 'النص أسفل الدخول', en: 'Below enter text', def: 'يمكنك تغيير نوع المتجر لاحقاً' },
                { key: 'footer', ar: 'نص التذييل', en: 'Footer text', def: 'تصميم وتطوير 3asem Kota 2027' },
                { key: 'thankYou', ar: 'شكر الفاتورة', en: 'Receipt thanks', def: 'شكراً لتسوقكم معنا' },
              ].map((f) => (
                <div key={f.key} className="grid gap-2 sm:grid-cols-[140px_1fr_1fr]">
                  <div className="flex items-center text-xs font-bold text-white/60">{f.ar}</div>
                  <input className="input-glass text-sm" placeholder={f.def} value={textEdits[`${f.key}-ar`] ?? ''}
                    onChange={(e) => setTextEdits({ ...textEdits, [`${f.key}-ar`]: e.target.value })} />
                  <input className="input-glass text-sm" placeholder={f.en} value={textEdits[`${f.key}-en`] ?? ''}
                    onChange={(e) => setTextEdits({ ...textEdits, [`${f.key}-en`]: e.target.value })} dir="ltr" />
                </div>
              ))}
              <NeonButton onClick={() => { setAppTexts(textEdits); toast(ar ? 'تم حفظ النصوص' : 'Texts saved'); }}><Check size={14} /> {ar ? 'حفظ' : 'Save'}</NeonButton>
            </div>
          )}

          {tab === 'branches' && (
            <div className="space-y-2.5">
              {branches.map((b, i) => (
                <div key={`${b.store}-${b.id}`} className="glass flex items-center gap-2 rounded-xl p-3">
                  <Badge tone="accent">{STORE_TYPES.find((s) => s.id === b.store)?.name.ar}</Badge>
                  <input className="input-glass flex-1 !py-1.5 text-sm" value={b.name}
                    onChange={(e) => setBranches(branches.map((x, xi) => (xi === i ? { ...x, name: e.target.value } : x)))} />
                </div>
              ))}
              <NeonButton onClick={() => toast(ar ? 'تم حفظ الفروع' : 'Branches saved')}><Check size={14} /> {ar ? 'حفظ' : 'Save'}</NeonButton>
            </div>
          )}

          {tab === 'staff' && (
            <div className="space-y-2.5">
              <p className="text-xs text-white/45">
                {ar ? 'كل رمز ظاهر يمكن لل تاجر تغييره — يمنح الموظف دخولاً لوظائفه في متجره حسب دوره.'
                  : 'Each visible passcode is merchant-editable — it grants the employee access to their store functions by role.'}
              </p>
              {staff.map((u) => (
                <div key={u.id} className="glass flex flex-wrap items-center gap-2 rounded-xl p-3">
                  <div className="min-w-32 flex-1">
                    <div className="text-sm font-black">{u.name.split('|')[0].trim()}</div>
                    <div className="text-[10px] text-white/40">{u.name.split('|')[1]?.trim()}</div>
                  </div>
                  <Badge tone="accent">{ROLE_LABELS[u.role][lang]}</Badge>
                  <input className="input-glass w-24 text-center font-num tracking-[0.3em]" dir="ltr" maxLength={6}
                    value={u.passcode ?? ''} placeholder="••••"
                    onChange={(e) => updateStaffPass(u.id, e.target.value.replace(/\D/g, ''))} />
                </div>
              ))}
              <NeonButton onClick={() => toast(ar ? 'تم حفظ رموز الموظفين' : 'Staff passcodes saved')}><Check size={14} /> {ar ? 'حفظ' : 'Save'}</NeonButton>
            </div>
          )}

          {tab === 'system' && (
            <div className="space-y-3">
              {[
                { label: ar ? 'وضع الصيانة (إيقاف مؤقت لكل الفروع)' : 'Maintenance mode (pause all branches)', def: false },
                { label: ar ? 'فرض تسجيل IMEI في محلات الجوالات' : 'Force IMEI registration (mobile stores)', def: true },
                { label: ar ? 'تصدير تلقائي يومي للفواتير' : 'Auto daily invoice export', def: false },
                { label: ar ? 'عرض شعار المصمم في الفواتير' : 'Show designer logo on receipts', def: true },
              ].map((o, i) => (
                <SystemToggle key={i} label={o.label} def={o.def} ar={ar} />
              ))}
              <div className="mt-2 flex items-center justify-between rounded-xl border border-rose-500/30 bg-rose-500/8 p-3.5">
                <div className="text-xs font-bold text-rose-200">{ar ? 'قفل الرمز السري وتغييره' : 'Lock & rotate passcode'}</div>
                <NeonButton variant="danger" onClick={() => { setUnlocked(false); setPass(''); }}>
                  <X size={13} /> {ar ? 'قفل اللوحة' : 'Lock panel'}
                </NeonButton>
              </div>

              {/* source download */}
              <div className="glass rounded-xl p-4">
                <h4 className="mb-2 flex items-center gap-2 text-sm font-black"><FileArchive size={15} className="accent-text" /> {ar ? 'تنزيل ملفات المصدر' : 'Download source files'}</h4>
                <p className="mb-3 text-[11px] text-white/45">
                  {ar ? 'نزّل كود التطبيق الكامل للنسخ الاحتياطي أو التطوير الخارجي.' : 'Download the full app source for backup or external development.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <NeonButton variant="ghost" onClick={() => downloadSource(false)}><FileCode2 size={14} /> {ar ? 'ملف المصدر' : 'Source file'}</NeonButton>
                  <NeonButton variant="ghost" onClick={() => downloadSource(true)}><FileArchive size={14} /> {ar ? 'ملف مضغوط (كل الملفات)' : 'Zip archive (all files)'}</NeonButton>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

function SystemToggle({ label, def, ar }: { label: string; def: boolean; ar: boolean }) {
  const [on, setOn] = useState(def);
  return (
    <button onClick={() => setOn(!on)} className={`glass flex w-full items-center justify-between rounded-xl p-3.5 text-start text-xs font-bold transition ${on ? 'accent-border' : ''}`}>
      <span className="text-white/75">{label}</span>
      <span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition ${on ? 'accent-bg' : 'bg-white/15'}`}>
        <motion.span className="h-4 w-4 rounded-full bg-white" animate={{ x: on ? (ar ? -16 : 16) : 0 }} transition={{ duration: 0.2 }} />
      </span>
    </button>
  );
}
