import React, { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react';
import type {
  Lang, StoreTypeId, Product, Sale, Customer, Supplier, Expense, JournalEntry,
  StaffUser, PurchaseOrder, StockMovement, CartLine, PaymentMethod, Branch,
  RepairTicket, DeliveryOrder,
} from '../lib/types';
import { CURRENCIES, STORE_TYPES } from '../lib/storeTypes';
import {
  getSeedProducts, getSeedCustomers, getSeedSuppliers, getSeedExpenses,
  getSeedSales, getSeedJournal, getSeedPurchaseOrders, getSeedMovements,
  getSeedRepairs, getSeedDeliveries, BRANCHES, STAFF,
} from '../lib/mockData';
import { supabase } from '../lib/supabase';
import type { ProductRow, SaleRow, StaffRow, ExpenseRow } from '../lib/supabase';

interface Toast { id: number; message: string; kind: 'success' | 'info' | 'error' }

export type ThemeMode = 'night' | 'day';

export const ROLE_SECTION_ACCESS: Record<string, string[]> = {
  owner: ['dashboard', 'sections', 'pos', 'inventory', 'accounting', 'staff', 'settings'],
  manager: ['dashboard', 'sections', 'pos', 'inventory', 'staff', 'settings'],
  cashier: ['pos', 'sections'],
  warehouse: ['inventory', 'sections'],
  accountant: ['accounting', 'dashboard'],
  technician: ['sections', 'pos'],
};

export const DESIGNER_PASSCODE = '1122';

export const THEME_PRESETS: { id: string; name: { ar: string; en: string }; accent: string; accent2: string }[] = [
  { id: 'cyber', name: { ar: 'سايبر سيان', en: 'Cyber Cyan' }, accent: '0 240 255', accent2: '0 255 163' },
  { id: 'violet', name: { ar: 'بنفسجي كهربائي', en: 'Electric Violet' }, accent: '112 0 255', accent2: '0 240 255' },
  { id: 'emerald', name: { ar: 'زمردي نابض', en: 'Emerald Pulse' }, accent: '0 255 163', accent2: '0 240 255' },
  { id: 'amber', name: { ar: 'كهرماني ذهبي', en: 'Golden Amber' }, accent: '255 184 0', accent2: '255 92 92' },
  { id: 'rose', name: { ar: 'وردي حيوي', en: 'Vivid Rose' }, accent: '255 56 160', accent2: '112 0 255' },
  { id: 'sky', name: { ar: 'سماوي عميق', en: 'Deep Sky' }, accent: '77 166 255', accent2: '0 240 255' },
];

interface StoreData {
  products: Product[];
  sales: Sale[];
  repairs: RepairTicket[];
  deliveries: DeliveryOrder[];
}

interface Ctx {
  lang: Lang; dir: 'rtl' | 'ltr';
  setLang: (l: Lang) => void;
  storeType: StoreTypeId | null;
  setStoreType: (s: StoreTypeId | null) => void;
  currency: string;
  setCurrency: (c: string) => void;
  symbol: string;
  fmt: (n: number, decimals?: number) => string;
  vatRate: number;
  setVatRate: (v: number) => void;
  branchId: string;
  setBranchId: (b: string) => void;
  role: string;
  setRole: (r: string) => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  themeAccent: { accent: string; accent2: string } | null;
  setThemeAccent: (a: { accent: string; accent2: string } | null) => void;
  disabledStores: StoreTypeId[];
  setDisabledStores: (s: StoreTypeId[]) => void;
  appTexts: Record<string, string>;
  setAppTexts: (t: Record<string, string>) => void;
  canAccess: (page: string) => boolean;
  products: Product[]; sales: Sale[]; customers: Customer[]; suppliers: Supplier[];
  expenses: Expense[]; journal: JournalEntry[]; staff: StaffUser[];
  branches: Branch[]; purchaseOrders: PurchaseOrder[]; movements: StockMovement[];
  repairs: RepairTicket[]; deliveries: DeliveryOrder[];
  addProduct: (p: Product) => void;
  updateProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  checkout: (lines: CartLine[], payments: { method: PaymentMethod; amount: number }[], discount: number, customerName?: string) => Sale;
  addExpense: (e: Expense) => void;
  addStaff: (u: StaffUser) => void;
  toggleStaff: (id: string) => void;
  updateStaffPasscode: (u: StaffUser, code: string) => void;
  setStaff: React.Dispatch<React.SetStateAction<StaffUser[]>>;
  advanceRepair: (id: string) => void;
  addRepair: (r: RepairTicket) => void;
  advanceDelivery: (id: string) => void;
  receivePO: (id: string) => void;
  resetStoreData: () => void;
  copyStoreData: () => void;
  toasts: Toast[];
  toast: (message: string, kind?: Toast['kind']) => void;
}

const AppCtx = createContext<Ctx | null>(null);

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp outside provider');
  return ctx;
}

const ALL_STORES: StoreTypeId[] = ['mobile', 'electronics', 'clothing', 'shoes', 'pharmacy'];

const toProductRow = (p: Product, storeType: StoreTypeId): ProductRow => ({
  id: p.id, store_type: storeType, name: p.name, name_en: p.nameEn, sku: p.sku, barcode: p.barcode,
  category: p.category, brand: p.brand ?? null, cost: p.cost, price: p.price, unit: p.unit,
  stock: p.stock, reorder_level: p.reorderLevel, sold: p.sold,
  expiry: p.expiry ?? null, batch: p.batch ?? null, imei: p.imei ?? null, imei2: p.imei2 ?? null,
  serial: p.serial ?? null, warranty_months: p.warrantyMonths ?? null, condition: p.condition ?? null,
  storage: p.storage ?? null, ram: p.ram ?? null, sizes: p.sizes ?? null, colors: p.colors ?? null,
  season: p.season ?? null, prescription: p.prescription ?? false, specs: p.specs ?? null,
  variants: p.variants,
});

const toSaleRow = (s: Sale, storeType: StoreTypeId): SaleRow => ({
  id: s.id, store_type: storeType, date: s.date, hour: s.hour, branch_id: s.branchId,
  cashier_id: s.cashierId, lines: s.lines, subtotal: s.subtotal, discount: s.discount,
  tax: s.tax, total: s.total, payments: s.payments, customer_name: s.customerName ?? null, status: s.status,
});

const toStaffRow = (u: StaffUser): StaffRow => ({
  id: u.id, name: u.name, role: u.role, phone: u.phone, active: u.active, sales: u.sales, passcode: u.passcode ?? '',
});

const toExpenseRow = (e: Expense): ExpenseRow => ({
  id: e.id, date: e.date, category: e.category, amount: e.amount, note: e.note ?? null,
});

// Fire-and-forget persistence: mock data stays the source of truth for the UI
// (the seed set is rich and app-specific), while every write mirrors to
// Supabase so state survives reloads and future devices can read it back.
const push = (table: string, rows: unknown[]) => {
  if (!rows.length) return;
  void supabase.from(table).upsert(rows as never, { onConflict: 'id', ignoreDuplicates: false })
    .then(({ error }) => { if (error) console.error(`[supabase:${table}]`, error.message); });
};

export function useSupabaseSync(deps: unknown) {
  useEffect(() => {
    const state = deps as {
      data: Record<StoreTypeId, StoreData>;
      staff: StaffUser[];
      expenses: Expense[];
    };
    if (!state) return;
    const productRows = ALL_STORES.flatMap((st) => state.data[st].products.map((p) => toProductRow(p, st)));
    const saleRows = ALL_STORES.flatMap((st) => state.data[st].sales.map((s) => toSaleRow(s, st)));
    push('products', productRows);
    push('sales', saleRows);
    push('staff', state.staff.map(toStaffRow));
    push('expenses', state.expenses.map(toExpenseRow));
  }, [deps]);
}

export function useSupabaseLoad(onLoaded: (d: { products: ProductRow[]; sales: SaleRow[]; staff: StaffRow[]; expenses: ExpenseRow[] }) => void) {
  useEffect(() => {
    void (async () => {
      const [p, s, st, e] = await Promise.all([
        supabase.from('products').select('*').limit(5000),
        supabase.from('sales').select('*').limit(5000),
        supabase.from('staff').select('*').limit(500),
        supabase.from('expenses').select('*').limit(5000),
      ]);
      if (p.error || s.error || st.error || e.error) {
        console.error('[supabase:load]', p.error ?? s.error ?? st.error ?? e.error?.message);
        return;
      }
      if (!p.data?.length && !s.data?.length) return; // first run: keep rich seed data
      onLoaded({
        products: p.data as ProductRow[],
        sales: s.data as SaleRow[],
        staff: st.data as StaffRow[],
        expenses: e.data as ExpenseRow[],
      });
    })();
  }, [onLoaded]);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('ar');
  const [storeType, setStoreTypeRaw] = useState<StoreTypeId | null>(null);
  const [currency, setCurrency] = useState('SAR');
  const [vatRate, setVatRate] = useState(15);
  const [branchId, setBranchId] = useState('b1');
  const [role, setRole] = useState('owner');
  const [theme, setTheme] = useState<ThemeMode>('night');
  const [themeAccent, setThemeAccent] = useState<{ accent: string; accent2: string } | null>(null);
  const [disabledStores, setDisabledStores] = useState<StoreTypeId[]>([]);
  const [appTexts, setAppTexts] = useState<Record<string, string>>({});

  const [data, setData] = useState<Record<StoreTypeId, StoreData>>(() => {
    const seed = {} as Record<StoreTypeId, StoreData>;
    ALL_STORES.forEach((id) => {
      const products = getSeedProducts(id);
      seed[id] = {
        products,
        sales: getSeedSales(products),
        repairs: getSeedRepairs(id),
        deliveries: getSeedDeliveries(id),
      };
    });
    return seed;
  });

  const [customers, setCustomers] = useState<Customer[]>(getSeedCustomers);
  const [suppliers] = useState<Supplier[]>(getSeedSuppliers);
  const [expenses, setExpenses] = useState<Expense[]>(getSeedExpenses);
  const [journal] = useState<JournalEntry[]>(getSeedJournal);
  const [staff, setStaff] = useState<StaffUser[]>(STAFF);
  const [purchaseOrders, setPOs] = useState<PurchaseOrder[]>(getSeedPurchaseOrders);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const hydrate = useCallback((d: { products: ProductRow[]; sales: SaleRow[]; staff: StaffRow[]; expenses: ExpenseRow[] }) => {
    const byStore = {} as Record<StoreTypeId, StoreData>;
    ALL_STORES.forEach((st) => {
      const prods = d.products.filter((p) => p.store_type === st);
      if (!prods.length) return;
      byStore[st] = {
        products: prods.map((p) => ({
          id: p.id, name: p.name, nameEn: p.name_en || p.name, sku: p.sku, barcode: p.barcode,
          category: p.category, brand: p.brand ?? undefined, cost: Number(p.cost), price: Number(p.price),
          unit: p.unit, stock: p.stock, reorderLevel: p.reorder_level, sold: p.sold,
          expiry: p.expiry ?? undefined, batch: p.batch ?? undefined, imei: p.imei ?? undefined,
          imei2: p.imei2 ?? undefined, serial: p.serial ?? undefined, warrantyMonths: p.warranty_months ?? undefined,
          condition: (p.condition as Product['condition']) ?? undefined, storage: p.storage ?? undefined,
          ram: p.ram ?? undefined, sizes: p.sizes ?? undefined, colors: p.colors ?? undefined,
          season: p.season ?? undefined, prescription: p.prescription ?? undefined, specs: p.specs ?? undefined,
          variants: (p.variants as Product['variants']) ?? [],
        })),
        sales: d.sales.filter((s) => s.store_type === st).map((s) => ({
          id: s.id, date: s.date, hour: s.hour, branchId: s.branch_id, cashierId: s.cashier_id,
          lines: s.lines as Sale['lines'], subtotal: Number(s.subtotal), discount: Number(s.discount),
          tax: Number(s.tax), total: Number(s.total), payments: s.payments as Sale['payments'],
          customerName: s.customer_name ?? undefined, status: s.status as Sale['status'],
        })),
        repairs: getSeedRepairs(st),
        deliveries: getSeedDeliveries(st),
      };
    });
    setData((cur) => ({ ...cur, ...byStore }));
    if (d.staff.length) setStaff(d.staff.map((u) => ({ id: u.id, name: u.name, role: u.role as StaffUser['role'], phone: u.phone, active: u.active, sales: Number(u.sales), passcode: u.passcode })));
    if (d.expenses.length) setExpenses(d.expenses.map((e) => ({ id: e.id, date: e.date, category: e.category, amount: Number(e.amount), note: e.note ?? undefined })));
  }, []);
  useSupabaseLoad(hydrate);

  // designer-edited texts + availability: load once, persist on change
  useEffect(() => {
    void supabase.from('app_settings').select('key,value').then(({ data, error }) => {
      if (error) return console.error('[supabase:settings]', error.message);
      if (!data) return;
      for (const row of data) {
        if (row.key === 'app_texts' && row.value && typeof row.value === 'object') setAppTexts(row.value as Record<string, string>);
      }
    });
  }, []);

  const saveAppTexts = useCallback((t: Record<string, string>) => {
    setAppTexts(t);
    void supabase.from('app_settings').upsert({ key: 'app_texts', value: t }, { onConflict: 'key' })
      .then(({ error }) => { if (error) console.error('[supabase:app_texts]', error.message); });
  }, []);

  const toast = useCallback((message: string, kind: Toast['kind'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const applyAccent = useCallback((accent: string, accent2: string) => {
    document.documentElement.style.setProperty('--accent', accent);
    document.documentElement.style.setProperty('--accent-2', accent2);
  }, []);

  const applyTheme = useCallback((t: ThemeMode) => {
    document.documentElement.dataset.theme = t;
  }, []);

  useEffect(() => { applyTheme(theme); }, [theme, applyTheme]);

  // mirror every state change to Supabase; hydrate from it on first mount
  useSupabaseSync(data && staff && expenses ? { data, staff, expenses } : null);

  const setStoreType = useCallback((s: StoreTypeId | null) => {
    setStoreTypeRaw(s);
    if (!s) return;
    const cfg = STORE_TYPES.find((x) => x.id === s);
    if (cfg) {
      document.documentElement.style.setProperty('--accent', cfg.accent);
      document.documentElement.style.setProperty('--accent-2', cfg.accent2);
    }
  }, []);

  const symbol = CURRENCIES.find((x) => x.code === currency)!.symbol[lang];

  useEffect(() => {
    if (themeAccent) {
      document.documentElement.style.setProperty('--accent', themeAccent.accent);
      document.documentElement.style.setProperty('--accent-2', themeAccent.accent2);
    }
  }, [themeAccent]);

  const fmt = useCallback((n: number, decimals = 2) => {
    const rate = CURRENCIES.find((x) => x.code === currency)!.rate;
    return `${(n * rate).toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-arab' : 'en-US', {
      minimumFractionDigits: decimals, maximumFractionDigits: decimals,
    })} ${symbol}`;
  }, [currency, lang, symbol]);

  const products = storeType ? data[storeType].products : [];
  const sales = storeType ? data[storeType].sales : [];
  const repairs = storeType ? data[storeType].repairs : [];
  const deliveries = storeType ? data[storeType].deliveries : [];

  const setStoreData = useCallback((fn: (d: StoreData) => StoreData) => {
    setStoreTypeRaw((cur) => {
      if (cur) setData((d) => ({ ...d, [cur]: fn(d[cur]) }));
      return cur;
    });
  }, []);

  const addProduct = useCallback((p: Product) => {
    setStoreData((d) => ({ ...d, products: [p, ...d.products] }));
  }, [setStoreData]);

  const updateProduct = useCallback((p: Product) => {
    setStoreData((d) => ({ ...d, products: d.products.map((x) => (x.id === p.id ? p : x)) }));
  }, [setStoreData]);

  const deleteProduct = useCallback((id: string) => {
    setStoreData((d) => ({ ...d, products: d.products.filter((x) => x.id !== id) }));
  }, [setStoreData]);

  const checkout = useCallback((lines: CartLine[], payments: { method: PaymentMethod; amount: number }[], discount: number, customerName?: string): Sale => {
    const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
    const tax = Math.round((subtotal - discount) * (vatRate / 100) * 100) / 100;
    const total = subtotal - discount + tax;
    const now = new Date();
    const sale: Sale = {
      id: `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 900 + 100)}`,
      date: now.toISOString(), hour: now.getHours(), branchId, cashierId: 'u3',
      lines, subtotal, discount, tax, total, payments, customerName, status: 'completed',
    };
    setStoreData((d) => ({
      ...d,
      products: d.products.map((p) => {
        const affected = lines.filter((l) => l.productId === p.id);
        if (!affected.length) return p;
        const dec = affected.reduce((a, l) => a + l.qty, 0);
        return { ...p, stock: p.stock - dec, sold: p.sold + dec };
      }),
      sales: [sale, ...d.sales],
    }));
    return sale;
  }, [setStoreData, vatRate, branchId]);

  const addExpense = useCallback((e: Expense) => setExpenses((x) => [e, ...x]), []);
  const addStaff = useCallback((u: StaffUser) => setStaff((s) => [...s, u]), []);
  const toggleStaff = useCallback((id: string) => setStaff((s) => s.map((u) => (u.id === id ? { ...u, active: !u.active } : u))), []);
  const receivePO = useCallback((id: string) => setPOs((ps) => ps.map((p) => (p.id === id ? { ...p, status: 'received' } : p))), []);

  const advanceRepair = useCallback((id: string) => {
    setStoreData((d) => ({
      ...d,
      repairs: d.repairs.map((r) => (r.id === id ? { ...r, status: (r.status >= 2 ? 2 : r.status + 1) as RepairTicket['status'] } : r)),
    }));
  }, [setStoreData]);

  const addRepair = useCallback((r: RepairTicket) => {
    setStoreData((d) => ({ ...d, repairs: [r, ...d.repairs] }));
  }, [setStoreData]);

  const advanceDelivery = useCallback((id: string) => {
    setStoreData((d) => ({
      ...d,
      deliveries: d.deliveries.map((r) => (r.id === id ? { ...r, status: (r.status >= 2 ? 2 : r.status + 1) as DeliveryOrder['status'] } : r)),
    }));
  }, [setStoreData]);

  const canAccess = useCallback((page: string) => {
    const allowed = ROLE_SECTION_ACCESS[role] ?? ['*'];
    if (allowed.includes('*')) return true;
    if (page.startsWith('sec-')) return allowed.includes('sections');
    return allowed.includes(page);
  }, [role]);

  const updateStaffPasscode = useCallback((u: StaffUser, code: string) =>
    setStaff((s) => s.map((x) => (x.id === u.id ? { ...x, passcode: code } : x))), []);

  const resetStoreData = useCallback(() => {
    setData(() => {
      const seed = {} as Record<StoreTypeId, StoreData>;
      ALL_STORES.forEach((id) => {
        const products = getSeedProducts(id);
        seed[id] = {
          products, sales: getSeedSales(products),
          repairs: getSeedRepairs(id), deliveries: getSeedDeliveries(id),
        };
      });
      return seed;
    });
  }, []);

  const copyStoreData = useCallback(() => {
    setStoreTypeRaw((cur) => {
      if (cur) setData((d) => ({ ...d, [cur]: { ...d[cur], products: d[cur].products.map((p) => ({ ...p, id: `${p.id}-c${Date.now() % 1000}`, sold: 0, stock: p.stock })) } }));
      return cur;
    });
  }, []);

  const value: Ctx = {
    lang, dir: lang === 'ar' ? 'rtl' : 'ltr', setLang, storeType, setStoreType, currency, setCurrency,
    symbol, fmt, vatRate, setVatRate, branchId, setBranchId, role, setRole,
    theme, setTheme, themeAccent, setThemeAccent, disabledStores, setDisabledStores, canAccess,
    appTexts, setAppTexts: saveAppTexts,
    products, sales, customers, suppliers, expenses, journal, staff, branches: BRANCHES,
    purchaseOrders, movements: storeType ? getSeedMovements(products) : [],
    repairs, deliveries,
    addProduct, updateProduct, deleteProduct, checkout, addExpense, addStaff, toggleStaff, updateStaffPasscode, setStaff,
    advanceRepair, addRepair, advanceDelivery, receivePO, resetStoreData, copyStoreData, toasts, toast,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
