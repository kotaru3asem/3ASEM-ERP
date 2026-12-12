import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, ShieldCheck, Ban, CheckCircle2, Phone, KeyRound, Lock } from 'lucide-react';
import { useApp, ROLE_SECTION_ACCESS } from '../context/AppContext';
import { Modal, NeonButton, Field, Badge } from '../components/ui';
import { tr } from '../lib/i18n';
import { ROLE_LABELS, STORE_TYPES } from '../lib/storeTypes';
import type { RoleId, StaffUser } from '../lib/types';

const PERMISSIONS: Record<RoleId, string[]> = {
  owner: ['كل الصلاحيات | Full access'],
  manager: ['التقارير', 'المخزون', 'إدارة الكاشيرات', 'الخصومات'],
  cashier: ['نقطة البيع', 'الفاتورة', 'الإرجاع (بحدود)'],
  warehouse: ['المخزون', 'الجرد', 'أوامر الشراء'],
  accountant: ['المحاسبة', 'القيود', 'المصروفات', 'التقارير'],
  technician: ['تذاكر الصيانة', 'حالة الأجهزة'],
};

const PAGE_LABELS: Record<string, { ar: string; en: string }> = {
  dashboard: { ar: 'لوحة التحكم', en: 'Dashboard' },
  sections: { ar: 'الأقسام الخاصة', en: 'Industry Sections' },
  pos: { ar: 'نقطة البيع', en: 'POS' },
  inventory: { ar: 'المخزون', en: 'Inventory' },
  accounting: { ar: 'المحاسبة', en: 'Accounting' },
  staff: { ar: 'الموظفون', en: 'Staff' },
  settings: { ar: 'الإعدادات', en: 'Settings' },
};

export default function StaffPage() {
  const { lang, staff, addStaff, toggleStaff, updateStaffPasscode, storeType, fmt, toast } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', role: 'cashier' as RoleId });
  const [passOpen, setPassOpen] = useState<string | null>(null);
  const [passInput, setPassInput] = useState('');
  const [staffPasses, setStaffPasses] = useState<Record<string, string>>({});
  const merchantPassFor = (u: StaffUser) => staffPasses[u.id] ?? u.passcode ?? '';
  const setMerchantPass = (id: string, code: string) => {
    setStaffPasses({ ...staffPasses, [id]: code });
    const u = staff.find((x) => x.id === id);
    if (u) updateStaffPasscode(u, code);
  };
  const cfg = STORE_TYPES.find((s) => s.id === storeType) ?? STORE_TYPES[0];

  // technicians only make sense in mobile shops
  const roles = (Object.keys(ROLE_LABELS) as RoleId[]).filter((r) => r !== 'technician' || storeType === 'mobile');

  return (
    <div className="space-y-5" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black">{tr('staff', lang)}</h2>
        <NeonButton onClick={() => setOpen(true)}><UserPlus size={16} /> {tr('addStaff', lang)}</NeonButton>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {staff.map((u, i) => (
          <motion.div key={u.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.05, 0.3) }}
            className="glass glass-hover rounded-2xl p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="gradient-accent flex h-11 w-11 items-center justify-center rounded-2xl text-base font-black text-white">
                  {u.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-black">{u.name.split('|')[0].trim()}</div>
                  <div className="text-[11px] text-white/40">{u.name.split('|')[1]?.trim()}</div>
                </div>
              </div>
              <Badge tone={u.active ? 'success' : 'danger'}>{u.active ? tr('active', lang) : tr('inactive', lang)}</Badge>
            </div>

            <div className="mt-4">
              <Badge tone="accent"><ShieldCheck size={11} /> {ROLE_LABELS[u.role][lang]}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(ROLE_SECTION_ACCESS[u.role] ?? []).map((sec) => (
                <span key={sec} className="rounded-lg bg-white/6 px-2 py-0.5 text-[10px] font-bold text-white/55">
                  {PAGE_LABELS[sec]?.[lang === 'ar' ? 'ar' : 'en'] ?? sec}
                </span>
              ))}
              {u.role === 'owner' && (
                <span className="rounded-lg bg-white/6 px-2 py-0.5 text-[10px] font-bold text-white/55">
                  {lang === 'ar' ? 'كل الصلاحيات' : 'Full access'}
                </span>
              )}
            </div>

            <button onClick={() => { setPassOpen(u.id); setPassInput(''); }}
              className="mt-3 flex w-full items-center justify-between rounded-xl bg-white/4 px-3 py-2.5 text-xs font-bold text-white/60 transition hover:bg-white/8 hover:accent-border">
              <span className="flex items-center gap-1.5"><KeyRound size={13} className="accent-text" /> {lang === 'ar' ? 'رمز الدخول الخاص' : 'Personal passcode'}</span>
              <span className="font-num">{merchantPassFor(u) ? `•••• (${merchantPassFor(u)})` : '—'}</span>
            </button>

            <div className="mt-4 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-num text-[11px] text-white/45"><Phone size={12} /> {u.phone}</span>
              <button onClick={() => toggleStaff(u.id)}
                className={`rounded-lg p-2 transition ${u.active ? 'bg-white/6 text-white/55 hover:text-rose-300' : 'bg-emerald-500/12 text-emerald-300'}`}
                title={u.active ? tr('inactive', lang) : tr('active', lang)}>
                {u.active ? <Ban size={14} /> : <CheckCircle2 size={14} />}
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={tr('addStaff', lang)}>
        <div className="space-y-3">
          <Field label={lang === 'ar' ? 'الاسم (عربي | English)' : 'Name (Arabic | English)'}>
            <input className="input-glass" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="عبدالله محمد | Abdullah Mohammed" />
          </Field>
          <Field label={tr('phone', lang)}>
            <input className="input-glass font-num" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <Field label={tr('role', lang)}>
            <select className="input-glass" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as RoleId })}>
              {roles.map((r) => <option key={r} value={r}>{ROLE_LABELS[r][lang]}</option>)}
            </select>
          </Field>
          <NeonButton className="w-full" onClick={() => {
            if (!form.name) { toast(lang === 'ar' ? 'أدخل الاسم' : 'Name required', 'error'); return; }
            const u: StaffUser = { id: `u-${Date.now()}`, name: form.name, phone: form.phone, role: form.role, active: true, sales: 0 };
            addStaff(u);
            toast(lang === 'ar' ? 'تم إضافة الموظف' : 'Staff member added');
            setOpen(false); setForm({ name: '', phone: '', role: 'cashier' });
          }}>{tr('save', lang)}</NeonButton>
        </div>
      </Modal>

      <Modal open={!!passOpen} onClose={() => setPassOpen(null)} title={lang === 'ar' ? 'تعيين رمز الدخول للموظف' : 'Set staff passcode'}>
        <div className="space-y-3">
          <p className="text-xs text-white/50">
            {lang === 'ar' ? 'اختر ما يفتح له هذا الموظف حسب وظيفته، ثم عيّن رمزاً سرياً خاصاً به للدخول إلى وظائفه في المتجر.'
              : 'Choose what this employee can open based on their role, then assign a personal passcode for their store functions.'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(ROLE_SECTION_ACCESS[staff.find((u) => u.id === passOpen)?.role ?? 'cashier'] ?? []).map((sec) => (
              <Badge key={sec} tone="accent">{PAGE_LABELS[sec]?.[lang === 'ar' ? 'ar' : 'en'] ?? sec}</Badge>
            ))}
          </div>
          <Field label={lang === 'ar' ? 'الرمز السري (4 أرقام)' : 'Passcode (4 digits)'}>
            <input className="input-glass text-center font-num tracking-[0.4em]" value={passInput} maxLength={4} dir="ltr"
              onChange={(e) => setPassInput(e.target.value.replace(/\D/g, ''))} placeholder="••••" />
          </Field>
          <NeonButton className="w-full" onClick={() => {
            if (passInput.length !== 4) { toast(lang === 'ar' ? 'أدخل 4 أرقام' : 'Enter 4 digits', 'error'); return; }
            setMerchantPass(passOpen!, passInput);
            toast(lang === 'ar' ? 'تم تغيير الرمز السري للموظف' : 'Staff passcode changed');
            setPassOpen(null);
          }}>{tr('save', lang)}</NeonButton>
        </div>
      </Modal>
    </div>
  );
}
