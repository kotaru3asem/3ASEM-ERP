import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Wallet, Users, FileSpreadsheet, Plus, Percent, Download, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal, NeonButton, Badge, Field } from '../components/ui';
import { tr } from '../lib/i18n';

type Tab = 'pl' | 'journal' | 'expenses' | 'ledgers' | 'tax';

export default function Accounting() {
  const { lang, fmt, journal, expenses, addExpense, customers, suppliers, sales, vatRate, toast } = useApp();
  const [tab, setTab] = useState<Tab>('pl');
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [exp, setExp] = useState({ category: 'إيجار', amount: 0, note: '' });

  const taxData = useMemo(() => {
    const outputVat = sales.reduce((a, s) => a + s.tax, 0);
    const inputVat = expenses.reduce((a, e) => a + e.amount * 0.15, 0);
    return { outputVat, inputVat, net: outputVat - inputVat };
  }, [sales, expenses]);

  const pl = useMemo(() => {
    const revenue = sales.reduce((a, s) => a + s.subtotal - s.discount, 0);
    const cogs = sales.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.cost * l.qty, 0), 0);
    const gross = revenue - cogs;
    const expTotal = expenses.reduce((a, e) => a + e.amount, 0);
    return { revenue, cogs, gross, expTotal, net: gross - expTotal };
  }, [sales, expenses]);

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'pl', label: tr('pl', lang), icon: FileSpreadsheet },
    { id: 'journal', label: tr('journal', lang), icon: BookOpen },
    { id: 'expenses', label: tr('expenses', lang), icon: Wallet },
    { id: 'ledgers', label: tr('customers', lang), icon: Users },
    { id: 'tax', label: tr('taxReport', lang), icon: Percent },
  ];

  const expCats = ['إيجار', 'رواتب', 'كهرباء ومياه', 'صيانة', 'تسويق', 'مصاريف تشغيلية'];

  return (
    <div className="space-y-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition ${tab === t.id ? 'accent-soft accent-text accent-border' : 'bg-white/4 text-white/55 border-white/10 hover:bg-white/8'}`}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
        <div className="flex-1" />
        <NeonButton variant="ghost" onClick={() => toast(lang === 'ar' ? 'تم تصدير التقرير' : 'Report exported')}><Download size={15} /> {tr('exportPdf', lang)}</NeonButton>
      </div>

      {/* P&L */}
      {tab === 'pl' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
            <h3 className="mb-5 text-sm font-black">{tr('pl', lang)}</h3>
            {[
              { label: lang === 'ar' ? 'إيرادات المبيعات' : 'Sales Revenue', v: pl.revenue, tone: 'pos' },
              { label: lang === 'ar' ? 'تكلفة المبيعات' : 'Cost of Goods Sold', v: -pl.cogs, tone: 'neg' },
              { label: lang === 'ar' ? 'مجمل الربح' : 'Gross Profit', v: pl.gross, tone: 'hl' },
              { label: tr('expenses', lang), v: -pl.expTotal, tone: 'neg' },
              { label: tr('netProfit', lang), v: pl.net, tone: pl.net >= 0 ? 'pos' : 'neg' },
            ].map((row, i) => (
              <div key={i} className={`flex items-center justify-between py-2.5 ${row.tone === 'hl' ? 'border-y border-white/10 my-1' : ''}`}>
                <span className={`text-sm ${row.tone === 'hl' ? 'font-black' : 'text-white/60'}`}>{row.label}</span>
                <span className={`font-num font-bold ${row.v < 0 ? 'text-rose-300' : row.tone === 'hl' ? 'accent-text text-lg' : 'text-white'}`}>{fmt(row.v)}</span>
              </div>
            ))}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="glass rounded-xl p-4 text-center">
                <div className="font-num text-2xl font-black accent-text">{pl.revenue ? ((pl.gross / pl.revenue) * 100).toFixed(1) : 0}%</div>
                <div className="mt-1 text-[11px] text-white/45">{tr('grossMargin', lang)}</div>
              </div>
              <div className="glass rounded-xl p-4 text-center">
                <div className="font-num text-2xl font-black text-emerald-300">{fmt(Math.max(0, pl.net), 0)}</div>
                <div className="mt-1 text-[11px] text-white/45">{tr('netProfit', lang)}</div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6">
            <h3 className="mb-5 text-sm font-black">{lang === 'ar' ? 'توزيع المصروفات' : 'Expense Breakdown'}</h3>
            <div className="space-y-3">
              {Object.entries(
                expenses.reduce<Record<string, number>>((acc, e) => { acc[e.category] = (acc[e.category] ?? 0) + e.amount; return acc; }, {})
              ).sort((a, b) => b[1] - a[1]).map(([cat, amt], i) => (
                <div key={cat}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-bold text-white/65">{cat}</span>
                    <span className="font-num text-white/50">{fmt(amt, 0)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/6">
                    <motion.div className="h-full rounded-full gradient-accent"
                      initial={{ width: 0 }} animate={{ width: `${(amt / expenses.reduce((a, e) => a + e.amount, 0)) * 100}%` }}
                      transition={{ delay: i * 0.08, duration: 0.6 }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Journal */}
      {tab === 'journal' && (
        <div className="glass overflow-x-auto rounded-2xl p-5">
          <table className="w-full min-w-[680px] text-sm">
            <thead><tr className="border-b border-white/10 text-[11px] font-bold text-white/40">
              <th className="p-3 text-start">{tr('date', lang)}</th>
              <th className="p-3 text-start">{tr('ref', lang)}</th>
              <th className="p-3 text-start">{tr('description', lang)}</th>
              <th className="p-3 text-start">{tr('account', lang)}</th>
              <th className="p-3 text-start">{tr('debit', lang)}</th>
              <th className="p-3 text-start">{tr('creditCol', lang)}</th>
            </tr></thead>
            <tbody>
              {journal.map((je) => je.lines.map((l, li) => (
                <tr key={je.id + li} className="border-b border-white/5 hover:bg-white/3">
                  <td className="font-num p-3 text-white/50">{li === 0 ? new Date(je.date).toLocaleDateString() : ''}</td>
                  <td className="font-num p-3 font-bold">{li === 0 ? je.ref : ''}</td>
                  <td className="p-3">{li === 0 ? je.description : ''}</td>
                  <td className="p-3 text-white/70">{l.account}</td>
                  <td className="font-num p-3 text-emerald-300">{l.debit ? fmt(l.debit) : '—'}</td>
                  <td className="font-num p-3 text-rose-300">{l.credit ? fmt(l.credit) : '—'}</td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      )}

      {/* Expenses */}
      {tab === 'expenses' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <NeonButton onClick={() => setExpenseOpen(true)}><Plus size={16} /> {tr('addExpense', lang)}</NeonButton>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {expenses.slice(0, 24).map((e, i) => (
              <motion.div key={e.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}
                className="glass glass-hover flex items-center justify-between rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/12 text-rose-300"><ArrowUpRight size={18} /></div>
                  <div>
                    <div className="text-sm font-bold">{e.category}</div>
                    <div className="font-num text-[10px] text-white/40">{new Date(e.date).toLocaleDateString()}</div>
                  </div>
                </div>
                <span className="font-num font-black text-rose-300">{fmt(e.amount)}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Ledgers */}
      {tab === 'ledgers' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5">
            <h3 className="mb-4 text-sm font-black">{tr('customers', lang)} — {lang === 'ar' ? 'المدينون' : 'Receivables'}</h3>
            <div className="space-y-2">
              {customers.map((c) => (
                <div key={c.id} className="glass flex items-center justify-between rounded-xl p-3.5">
                  <div>
                    <div className="text-sm font-bold">{c.name}</div>
                    <div className="font-num text-[10px] text-white/40">{c.phone}</div>
                  </div>
                  {c.balance > 0
                    ? <span className="font-num rounded-lg bg-amber-500/12 px-2.5 py-1 text-xs font-black text-amber-300">{fmt(c.balance)}</span>
                    : <Badge tone="success">{lang === 'ar' ? 'مسدد' : 'Settled'}</Badge>}
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="glass rounded-2xl p-5">
            <h3 className="mb-4 text-sm font-black">{tr('suppliers', lang)} — {lang === 'ar' ? 'الدائنون' : 'Payables'}</h3>
            <div className="space-y-2">
              {suppliers.map((s) => (
                <div key={s.id} className="glass flex items-center justify-between rounded-xl p-3.5">
                  <div>
                    <div className="text-sm font-bold">{s.name}</div>
                    <div className="font-num text-[10px] text-white/40">{s.phone}</div>
                  </div>
                  {s.balance > 0
                    ? <span className="font-num rounded-lg bg-rose-500/12 px-2.5 py-1 text-xs font-black text-rose-300">{fmt(s.balance)}</span>
                    : <Badge tone="success">{lang === 'ar' ? 'مسدد' : 'Settled'}</Badge>}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Tax */}
      {tab === 'tax' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass mx-auto max-w-lg rounded-2xl p-6 text-center">
          <Percent size={36} className="mx-auto accent-text" />
          <h3 className="mt-3 text-sm font-black">{tr('taxReport', lang)} ({vatRate}%)</h3>
          <div className="mt-5 space-y-3">
            <div className="glass rounded-xl p-4">
              <div className="text-xs text-white/50">{lang === 'ar' ? 'ضريبة المخرجات (مبيعات)' : 'Output VAT (Sales)'}</div>
              <div className="font-num mt-1 text-xl font-black text-emerald-300">{fmt(taxData.outputVat)}</div>
            </div>
            <div className="glass rounded-xl p-4">
              <div className="text-xs text-white/50">{lang === 'ar' ? 'ضريبة المدخلات (مشتريات/مصروفات)' : 'Input VAT (Purchases/Expenses)'}</div>
              <div className="font-num mt-1 text-xl font-black text-rose-300">{fmt(taxData.inputVat)}</div>
            </div>
            <div className="neon-border rounded-xl p-4">
              <div className="text-xs text-white/60">{lang === 'ar' ? 'الصافي المستحق للهيئة' : 'Net Due to Authority'}</div>
              <div className="font-num mt-1 text-2xl font-black accent-text">{fmt(taxData.net)}</div>
            </div>
          </div>
          <NeonButton className="mt-5 w-full" onClick={() => toast(lang === 'ar' ? 'تم تصدير إقرار الضريبة' : 'Tax return exported')}><Download size={15} /> {tr('exportExcel', lang)}</NeonButton>
        </motion.div>
      )}

      {/* add expense modal */}
      <Modal open={expenseOpen} onClose={() => setExpenseOpen(false)} title={tr('addExpense', lang)}>
        <div className="space-y-3">
          <Field label={tr('expenseCategory', lang)}>
            <select className="input-glass" value={exp.category} onChange={(e) => setExp({ ...exp, category: e.target.value })}>
              {expCats.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label={tr('amount', lang)}>
            <input type="number" className="input-glass font-num" value={exp.amount || ''} onChange={(e) => setExp({ ...exp, amount: Number(e.target.value) })} />
          </Field>
          <Field label={tr('note', lang)}>
            <input className="input-glass" value={exp.note} onChange={(e) => setExp({ ...exp, note: e.target.value })} />
          </Field>
          <NeonButton className="w-full" onClick={() => {
            if (!exp.amount) return;
            addExpense({ id: `ex-${Date.now()}`, date: new Date().toISOString(), category: exp.category, amount: exp.amount, note: exp.note });
            toast(lang === 'ar' ? 'تم تسجيل المصروف وإنشاء القيد المحاسبي' : 'Expense recorded with journal entry');
            setExpenseOpen(false); setExp({ category: 'إيجار', amount: 0, note: '' });
          }}>{tr('save', lang)}</NeonButton>
        </div>
      </Modal>
    </div>
  );
}
