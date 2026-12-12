import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(url, anonKey);

export interface ProductRow {
  id: string; store_type: string; name: string; name_en: string; sku: string; barcode: string;
  category: string; brand: string | null; cost: number; price: number; unit: string;
  stock: number; reorder_level: number; sold: number;
  expiry: string | null; batch: string | null; imei: string | null; imei2: string | null;
  serial: string | null; warranty_months: number | null; condition: string | null;
  storage: string | null; ram: string | null; sizes: string[] | null; colors: string[] | null;
  season: string | null; prescription: boolean | null; specs: Record<string, string> | null;
  variants: unknown;
}
export interface SaleRow {
  id: string; store_type: string; date: string; hour: number; branch_id: string; cashier_id: string;
  lines: unknown; subtotal: number; discount: number; tax: number; total: number;
  payments: unknown; customer_name: string | null; status: string;
}
export interface StaffRow {
  id: string; name: string; role: string; phone: string; active: boolean; sales: number; passcode: string;
}
export interface ExpenseRow { id: string; date: string; category: string; amount: number; note: string | null }
