export type StoreTypeId = 'mobile' | 'electronics' | 'clothing' | 'shoes' | 'pharmacy';
export type Lang = 'ar' | 'en';

export interface LocalText {
  ar: string;
  en: string;
}

export interface RepairTicket {
  id: string;
  device: string;
  issue: string;
  tech: string;
  status: 0 | 1 | 2; // received | in-progress | ready
  date: string;
}

export interface DeliveryOrder {
  id: string;
  customer: string;
  item: string;
  status: 0 | 1 | 2; // pending | scheduled | installed
  date: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  barcode?: string;
  price: number;
  cost: number;
  stock: number;
  imei?: string;
  imei2?: string;
  serial?: string;
  expiry?: string;
  batch?: string;
  condition?: 'new' | 'used';
}

export interface Product {
  id: string;
  name: string;
  nameEn: string;
  sku: string;
  barcode: string;
  category: string;
  brand?: string;
  cost: number;
  price: number;
  unit: string;
  stock: number;
  reorderLevel: number;
  sold: number;
  expiry?: string;
  batch?: string;
  imei?: string;
  imei2?: string;
  serial?: string;
  warrantyMonths?: number;
  condition?: 'new' | 'used';
  storage?: string;
  ram?: string;
  sizes?: string[];
  colors?: string[];
  season?: string;
  prescription?: boolean;
  specs?: Record<string, string>;
  variants: ProductVariant[];
}

export interface CartLine {
  productId: string;
  variantId?: string;
  name: string;
  price: number;
  cost: number;
  qty: number;
  unit: string;
  discount: number;
}

export interface Sale {
  id: string;
  date: string;
  hour: number;
  branchId: string;
  cashierId: string;
  lines: CartLine[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payments: { method: PaymentMethod; amount: number }[];
  customerName?: string;
  status: 'completed' | 'held' | 'returned';
}

export type PaymentMethod = 'cash' | 'card' | 'split' | 'credit';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  balance: number;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  balance: number;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  amount: number;
  note?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  ref: string;
  description: string;
  lines: { account: string; debit: number; credit: number }[];
}

export interface StaffUser {
  id: string;
  name: string;
  role: RoleId;
  phone: string;
  active: boolean;
  sales: number;
  passcode?: string;
}

export type RoleId = 'owner' | 'manager' | 'cashier' | 'warehouse' | 'accountant' | 'technician';

export interface Branch {
  id: string;
  name: string;
  city: string;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  date: string;
  items: number;
  total: number;
  status: 'pending' | 'received';
}

export interface StockMovement {
  id: string;
  date: string;
  productId: string;
  type: 'in' | 'out' | 'damaged' | 'audit';
  qty: number;
  note?: string;
}
