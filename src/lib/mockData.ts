import type {
  Product, Sale, Customer, Supplier, Expense, JournalEntry, StaffUser, Branch,
  PurchaseOrder, StockMovement, StoreTypeId, CartLine, RepairTicket, DeliveryOrder,
} from './types';
import { STORE_TYPES } from './storeTypes';

const rnd = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
let idSeq = 5000;
const nid = (p: string) => `${p}-${++idSeq}`;

export const BRANCHES: Branch[] = [
  { id: 'b1', name: 'الفرع الرئيسي', city: 'الرياض' },
  { id: 'b2', name: 'فرع المركز التجاري', city: 'جدة' },
];

export const STAFF: StaffUser[] = [
  { id: 'u1', name: 'عاصم أحمد | Asem Ahmed', role: 'owner', phone: '0501000001', active: true, sales: 0, passcode: '1010' },
  { id: 'u2', name: 'سارة العتيبي | Sara Alotaibi', role: 'manager', phone: '0501000002', active: true, sales: 0, passcode: '2020' },
  { id: 'u3', name: 'خالد حسن | Khalid Hassan', role: 'cashier', phone: '0501000003', active: true, sales: 48200, passcode: '3030' },
  { id: 'u4', name: 'مريم الزهراني | Maryam Alzahrani', role: 'cashier', phone: '0501000004', active: true, sales: 39600, passcode: '4040' },
  { id: 'u5', name: 'عمر قاسم | Omar Qassem', role: 'warehouse', phone: '0501000005', active: true, sales: 0, passcode: '5050' },
  { id: 'u6', name: 'ليلى منصور | Layla Mansour', role: 'accountant', phone: '0501000006', active: true, sales: 0, passcode: '6060' },
  { id: 'u7', name: 'يوسف الأنصاري | Yousef Alansari', role: 'technician', phone: '0501000007', active: true, sales: 0, passcode: '7070' },
];

interface Seed {
  name: string; nameEn: string; cat: number; brand: string; cost: number; price: number;
  unit: string; stock: number; sold: number;
  expiry?: string; batch?: string; serial?: string; warrantyMonths?: number;
  condition?: 'new' | 'used'; storage?: string; ram?: string;
  sizes?: string[]; colors?: string[]; season?: string; prescription?: boolean;
  specs?: Record<string, string>;
  variants?: { label: string; price: number; stock: number; imei?: string; imei2?: string; condition?: 'new' | 'used' }[];
}

/* ---------- mobile: phones, computers, playstation ---------- */
const MOBILE: Seed[] = [
  { name: 'آيفون 15 برو', nameEn: 'iPhone 15 Pro', cat: 0, brand: 'Apple', cost: 3300, price: 4199, unit: 'قطعة', stock: 0, sold: 145, condition: 'new', storage: '256GB', ram: '8GB', warrantyMonths: 12, variants: [
    { label: '256GB / تيتانيوم', price: 4199, stock: 6, imei: '354912084567101', imei2: '354912084567201' },
    { label: '256GB / أسود', price: 4199, stock: 4, imei: '354912084567102', imei2: '354912084567202' },
    { label: '512GB / أزرق', price: 4899, stock: 3, imei: '354912084567103', imei2: '354912084567203' }] },
  { name: 'سامسونج جالكسي S24', nameEn: 'Samsung Galaxy S24', cat: 0, brand: 'Samsung', cost: 2550, price: 3299, unit: 'قطعة', stock: 0, sold: 122, condition: 'new', storage: '256GB', ram: '8GB', warrantyMonths: 12, variants: [
    { label: '256GB / بنفسجي', price: 3299, stock: 5, imei: '356789104522110', imei2: '356789104522210' },
    { label: '512GB / رمادي', price: 3699, stock: 3, imei: '356789104522111', imei2: '356789104522211' }] },
  { name: 'جوال مستعمل - شاومي', nameEn: 'Used - Xiaomi 13', cat: 0, brand: 'Xiaomi', cost: 900, price: 1299, unit: 'قطعة', stock: 0, sold: 38, condition: 'used', storage: '128GB', ram: '8GB', variants: [
    { label: '128GB / أسود (مستعمل)', price: 1299, stock: 2, imei: '359822074510099', condition: 'used' }] },
  { name: 'لابتوب ألترا i7', nameEn: 'Ultra Laptop i7', cat: 1, brand: 'HP', cost: 3200, price: 4299, unit: 'قطعة', stock: 8, sold: 39, serial: 'LT-I7-9942', warrantyMonths: 12, specs: { المعالج: 'Core i7-1355U', الرام: '16GB', التخزين: '512GB SSD' } },
  { name: 'لابتوب القيمنق ROG', nameEn: 'ROG Gaming Laptop', cat: 1, brand: 'Asus', cost: 5100, price: 6499, unit: 'قطعة', stock: 5, sold: 27, serial: 'RG-4070-7712', warrantyMonths: 24, specs: { المعالج: 'Ryzen 9', الرام: '32GB', الكرت: 'RTX 4070' } },
  { name: 'بلايستيشن 5 سليم', nameEn: 'PlayStation 5 Slim', cat: 2, brand: 'Sony', cost: 1850, price: 2299, unit: 'قطعة', stock: 12, sold: 98, serial: 'PS5-SL-1122', warrantyMonths: 12 },
  { name: 'بلايستيشن 5 برو', nameEn: 'PlayStation 5 Pro', cat: 2, brand: 'Sony', cost: 2900, price: 3599, unit: 'قطعة', stock: 6, sold: 41, serial: 'PS5-PR-3344', warrantyMonths: 12 },
  { name: 'يد تحكم DualSense', nameEn: 'DualSense Controller', cat: 2, brand: 'Sony', cost: 180, price: 289, unit: 'قطعة', stock: 40, sold: 310, warrantyMonths: 6 },
  { name: 'شريحة ألعاب FC 26', nameEn: 'FC 26 Game Disc', cat: 2, brand: 'EA', cost: 190, price: 299, unit: 'قطعة', stock: 25, sold: 180 },
  { name: 'سماعات لاسلكية Buds Pro', nameEn: 'Wireless Buds Pro', cat: 3, brand: 'Anker', cost: 180, price: 299, unit: 'قطعة', stock: 34, sold: 210, warrantyMonths: 6 },
  { name: 'سماعة رأس جيمنج', nameEn: 'Gaming Headset', cat: 3, brand: 'HyperX', cost: 240, price: 389, unit: 'قطعة', stock: 12, sold: 74, warrantyMonths: 6 },
  { name: 'شاحن سريع 65W', nameEn: 'Fast Charger 65W', cat: 4, brand: 'Baseus', cost: 55, price: 99, unit: 'قطعة', stock: 88, sold: 340 },
  { name: 'كيبل USB-C', nameEn: 'USB-C Cable', cat: 4, brand: 'Baseus', cost: 15, price: 35, unit: 'قطعة', stock: 6, sold: 480 },
  { name: 'غطاء حماية سيليكون', nameEn: 'Silicone Case', cat: 5, brand: 'Spigen', cost: 12, price: 39, unit: 'قطعة', stock: 120, sold: 520, colors: ['أسود', 'أزرق', 'أحمر'] },
  { name: 'شاشة حماية زجاج', nameEn: 'Tempered Glass', cat: 5, brand: 'Spigen', cost: 6, price: 25, unit: 'قطعة', stock: 9, sold: 640 },
  { name: 'ساعة ذكية Watch 9', nameEn: 'Smart Watch 9', cat: 6, brand: 'Apple', cost: 1250, price: 1699, unit: 'قطعة', stock: 7, sold: 55, warrantyMonths: 12 },
];

/* ---------- electronics & appliances ---------- */
const ELECTRO: Seed[] = [
  { name: 'تلفزيون 55 بوصة 4K', nameEn: '55" 4K Smart TV', cat: 0, brand: 'Samsung', cost: 1450, price: 1999, unit: 'قطعة', stock: 14, sold: 62, serial: 'TV-55K-8801', warrantyMonths: 24, specs: { الدقة: '3840×2160', الحجم: '55 بوصة', النظام: 'Tizen' } },
  { name: 'تلفزيون 43 بوصة FHD', nameEn: '43" FHD TV', cat: 0, brand: 'LG', cost: 780, price: 1099, unit: 'قطعة', stock: 9, sold: 84, serial: 'TV-43F-4412', warrantyMonths: 24, specs: { الدقة: '1920×1080', الحجم: '43 بوصة' } },
  { name: 'ثلاجة نوفروست', nameEn: 'No-Frost Refrigerator', cat: 1, brand: 'Hitachi', cost: 2400, price: 3299, unit: 'قطعة', stock: 6, sold: 31, serial: 'RF-5511-2201', warrantyMonths: 36, specs: { السعة: '550 لتر', اللون: 'فضي' } },
  { name: 'غسالة أوتوماتيك 9كجم', nameEn: 'Washing Machine 9Kg', cat: 1, brand: 'Beko', cost: 1150, price: 1599, unit: 'قطعة', stock: 11, sold: 47, serial: 'WM-99X-3310', warrantyMonths: 24, specs: { الحمولة: '9 كجم', السرعة: '1200 rpm' } },
  { name: 'مكيف سبليت 2 طن', nameEn: 'Split AC 2 Ton', cat: 2, brand: 'Gree', cost: 1750, price: 2399, unit: 'قطعة', stock: 7, sold: 44, serial: 'AC-2T-7714', warrantyMonths: 36, specs: { القدرة: '2 طن', الطاقة: 'Inverter' } },
  { name: 'حاسوب محمول i7', nameEn: 'Laptop Core i7', cat: 3, brand: 'HP', cost: 3200, price: 4299, unit: 'قطعة', stock: 8, sold: 39, serial: 'LT-I7-9942', warrantyMonths: 12, specs: { المعالج: 'Core i7', الرام: '16GB' } },
  { name: 'طابعة ليزر', nameEn: 'Laser Printer', cat: 3, brand: 'Canon', cost: 620, price: 899, unit: 'قطعة', stock: 15, sold: 51, serial: 'PR-LBP-5510', warrantyMonths: 12 },
  { name: 'مثقاب كهربائي', nameEn: 'Electric Drill', cat: 4, brand: 'Bosch', cost: 340, price: 519, unit: 'قطعة', stock: 3, sold: 70, serial: 'DR-750W-2210', warrantyMonths: 12 },
  { name: 'مروحة سقف', nameEn: 'Ceiling Fan', cat: 5, brand: 'KDK', cost: 210, price: 329, unit: 'قطعة', stock: 22, sold: 96, serial: 'FN-56W-1201', warrantyMonths: 12 },
  { name: 'لمبات LED توفير', nameEn: 'LED Bulbs', cat: 5, brand: 'Philips', cost: 12, price: 25, unit: 'قطعة', stock: 4, sold: 520 },
];

/* ---------- clothing ---------- */
const CLOTHES: Seed[] = [
  { name: 'تي شيرت قطني', nameEn: 'Cotton T-Shirt', cat: 0, brand: 'Zara', cost: 28, price: 59, unit: 'قطعة', stock: 0, sold: 320, sizes: ['S', 'M', 'L', 'XL'], colors: ['أسود', 'أبيض', 'أزرق'], season: 'صيف 2026', variants: [
    { label: 'M / أسود', price: 59, stock: 22 }, { label: 'L / أسود', price: 59, stock: 18 },
    { label: 'XL / أبيض', price: 62, stock: 9 }, { label: 'S / أزرق', price: 59, stock: 15 }] },
  { name: 'قميص كلاسيك', nameEn: 'Classic Shirt', cat: 0, brand: 'H&M', cost: 45, price: 95, unit: 'قطعة', stock: 0, sold: 140, sizes: ['M', 'L', 'XL'], colors: ['أزرق', 'أبيض'], season: 'خريف 2026', variants: [
    { label: 'M / أزرق', price: 95, stock: 12 }, { label: 'L / أبيض', price: 95, stock: 14 }] },
  { name: 'بنطال كاجوال', nameEn: 'Casual Pants', cat: 0, brand: 'Levi’s', cost: 70, price: 149, unit: 'قطعة', stock: 0, sold: 96, sizes: ['30', '32', '34', '36'], colors: ['كحلي', 'بيج'], variants: [
    { label: '32 / كحلي', price: 149, stock: 10 }, { label: '34 / بيج', price: 149, stock: 8 }] },
  { name: 'فستان سواريه', nameEn: 'Evening Dress', cat: 1, brand: 'Mango', cost: 120, price: 265, unit: 'قطعة', stock: 0, sold: 58, sizes: ['S', 'M', 'L'], colors: ['أسود', 'خمري'], season: 'شتاء 2026', variants: [
    { label: 'M / أسود', price: 265, stock: 6 }, { label: 'L / خمري', price: 275, stock: 4 }] },
  { name: 'عباية مطرزة', nameEn: 'Embroidered Abaya', cat: 4, brand: 'نقاء', cost: 180, price: 389, unit: 'قطعة', stock: 0, sold: 74, sizes: ['52', '54', '56'], colors: ['أسود'], season: 'كل المواسم', variants: [
    { label: '54 / أسود', price: 389, stock: 9 }, { label: '56 / أسود', price: 399, stock: 5 }] },
  { name: 'جاكيت أطفال', nameEn: 'Kids Jacket', cat: 2, brand: 'LC Waikiki', cost: 55, price: 110, unit: 'قطعة', stock: 0, sold: 96, sizes: ['4Y', '6Y', '8Y'], colors: ['أحمر', 'كحلي'], season: 'شتاء 2026', variants: [
    { label: '6Y / كحلي', price: 110, stock: 11 }, { label: '8Y / أحمر', price: 110, stock: 8 }] },
  { name: 'طقم رياضي', nameEn: 'Tracksuit Set', cat: 3, brand: 'Adidas', cost: 130, price: 249, unit: 'قطعة', stock: 0, sold: 85, sizes: ['M', 'L', 'XL'], colors: ['رمادي', 'أسود'], variants: [
    { label: 'L / رمادي', price: 249, stock: 7 }, { label: 'XL / أسود', price: 249, stock: 6 }] },
  { name: 'شال حريري', nameEn: 'Silk Scarf', cat: 5, brand: 'Foulard', cost: 35, price: 79, unit: 'قطعة', stock: 30, sold: 120, colors: ['ذهبي', 'فضي'] },
];

/* ---------- shoes & bags ---------- */
const SHOES: Seed[] = [
  { name: 'حذاء رياضي أوريجنال', nameEn: 'Original Sneakers', cat: 3, brand: 'Nike', cost: 180, price: 380, unit: 'زوج', stock: 0, sold: 175, sizes: ['40', '41', '42', '43', '44'], colors: ['أسود', 'رمادي'], variants: [
    { label: '42 / أسود', price: 380, stock: 9 }, { label: '43 / رمادي', price: 380, stock: 7 }, { label: '44 / أسود', price: 385, stock: 5 }] },
  { name: 'حذاء كلاسيك جلد', nameEn: 'Leather Formal Shoes', cat: 0, brand: 'Bata', cost: 150, price: 290, unit: 'زوج', stock: 0, sold: 88, sizes: ['40', '42', '44'], colors: ['بني', 'أسود'], variants: [
    { label: '42 / بني', price: 290, stock: 10 }, { label: '44 / أسود', price: 290, stock: 6 }] },
  { name: 'صندل صيفي رجالي', nameEn: 'Men Summer Sandals', cat: 0, brand: 'Crocs', cost: 90, price: 179, unit: 'زوج', stock: 0, sold: 130, sizes: ['41', '42', '43'], colors: ['رملي', 'أسود'], season: 'صيف 2026', variants: [
    { label: '42 / رملي', price: 179, stock: 12 }, { label: '43 / أسود', price: 179, stock: 9 }] },
  { name: 'حذاء كعب حريمي', nameEn: 'Women Heels', cat: 1, brand: 'Charles & Keith', cost: 160, price: 329, unit: 'زوج', stock: 0, sold: 64, sizes: ['37', '38', '39'], colors: ['أحمر', 'أسود'], variants: [
    { label: '38 / أحمر', price: 329, stock: 5 }, { label: '39 / أسود', price: 329, stock: 4 }] },
  { name: 'حذاء أطفال مضيء', nameEn: 'Kids Light-Up Shoes', cat: 2, brand: 'Skechers', cost: 110, price: 219, unit: 'زوج', stock: 0, sold: 92, sizes: ['28', '30', '32'], colors: ['أزرق', 'وردي'], variants: [
    { label: '30 / أزرق', price: 219, stock: 8 }, { label: '32 / وردي', price: 219, stock: 6 }] },
  { name: 'حقيبة يد نسائية', nameEn: 'Women Handbag', cat: 4, brand: 'Charles & Keith', cost: 95, price: 199, unit: 'قطعة', stock: 24, sold: 64, colors: ['بيج', 'أسود'] },
  { name: 'حقيبة سفر', nameEn: 'Travel Bag', cat: 4, brand: 'American Tourister', cost: 210, price: 399, unit: 'قطعة', stock: 14, sold: 38, colors: ['كحلي', 'رمادي'] },
  { name: 'محفظة جلد رجالي', nameEn: 'Men Leather Wallet', cat: 5, brand: 'Rivera', cost: 45, price: 99, unit: 'قطعة', stock: 36, sold: 140, colors: ['بني', 'أسود'] },
  { name: 'حزام جلد', nameEn: 'Leather Belt', cat: 5, brand: 'Rivera', cost: 25, price: 55, unit: 'قطعة', stock: 40, sold: 130, sizes: ['M', 'L'], colors: ['أسود'] },
];

/* ---------- pharmacy ---------- */
const PHARMA: Seed[] = [
  { name: 'بنادول اكسترا 24 قرص', nameEn: 'Panadol Extra 24 Tabs', cat: 1, brand: 'GSK', cost: 9, price: 14, unit: 'علبة', stock: 120, sold: 640, expiry: '2027-08-01', batch: 'PX-2401' },
  { name: 'بروفين 400mg', nameEn: 'Brufen 400mg', cat: 1, brand: 'Abbott', cost: 11, price: 18, unit: 'علبة', stock: 85, sold: 410, expiry: '2027-05-15', batch: 'BR-3302' },
  { name: 'أوجمنتين 625mg', nameEn: 'Augmentin 625mg', cat: 2, brand: 'GSK', cost: 28, price: 42, unit: 'علبة', stock: 46, sold: 230, expiry: '2027-02-10', batch: 'AG-1120', prescription: true },
  { name: 'زيثروماكس 500mg', nameEn: 'Zithromax 500mg', cat: 2, brand: 'Pfizer', cost: 35, price: 52, unit: 'علبة', stock: 30, sold: 150, expiry: '2027-03-20', batch: 'ZT-2210', prescription: true },
  { name: 'كونجستال', nameEn: 'Congestal', cat: 1, brand: 'Sigma', cost: 6, price: 10, unit: 'علبة', stock: 140, sold: 520, expiry: '2026-12-25', batch: 'CG-9911' },
  { name: 'فيتامين سي 1000', nameEn: 'Vitamin C 1000', cat: 3, brand: 'Nature Boost', cost: 22, price: 39, unit: 'علبة', stock: 60, sold: 310, expiry: '2027-10-01', batch: 'VC-5522' },
  { name: 'أوميغا 3', nameEn: 'Omega 3', cat: 3, brand: 'Now Foods', cost: 45, price: 75, unit: 'علبة', stock: 38, sold: 180, expiry: '2027-11-11', batch: 'OM-3300' },
  { name: 'كريم مرطب طبي', nameEn: 'Medical Moisturizer', cat: 4, brand: 'Bioderma', cost: 52, price: 89, unit: 'قطعة', stock: 44, sold: 160 },
  { name: 'واقي شمس SPF50', nameEn: 'Sunscreen SPF50', cat: 4, brand: 'La Roche', cost: 65, price: 110, unit: 'قطعة', stock: 28, sold: 140 },
  { name: 'كمامات طبية 50 حبة', nameEn: 'Medical Masks 50pc', cat: 5, brand: 'MedPro', cost: 10, price: 20, unit: 'علبة', stock: 90, sold: 400 },
  { name: 'جهاز قياس ضغط', nameEn: 'BP Monitor', cat: 5, brand: 'Omron', cost: 150, price: 239, unit: 'قطعة', stock: 12, sold: 55, warrantyMonths: 24 },
  { name: 'شريط تحليل سكر 50', nameEn: 'Glucose Strips 50', cat: 5, brand: 'Accu-Chek', cost: 55, price: 85, unit: 'علبة', stock: 4, sold: 210, expiry: '2026-12-20', batch: 'GS-7788' },
];

const SEEDS: Record<StoreTypeId, Seed[]> = { mobile: MOBILE, electronics: ELECTRO, clothing: CLOTHES, shoes: SHOES, pharmacy: PHARMA };

const PRODUCT_SET: Record<StoreTypeId, Product[]> = {} as never;
export function getSeedProducts(storeId: StoreTypeId): Product[] {
  if (PRODUCT_SET[storeId]) return PRODUCT_SET[storeId];
  const cfg = STORE_TYPES.find((s) => s.id === storeId)!;
  const cats = cfg.categories.map((c) => c.ar);
  const products = SEEDS[storeId].map((s) => seedToProduct(s, storeId, cats));
  products.forEach((p) => {
    if (p.colors && !p.variants.length) {
      p.variants = p.colors.slice(0, 2).map((c, i) => ({
        id: `v-${p.sku}-${i}`, label: c, price: p.price, cost: p.cost,
        stock: Math.max(2, Math.round(p.stock / 2)), condition: p.condition,
      }));
    }
  });
  PRODUCT_SET[storeId] = products;
  return products;
}

function seedToProduct(seed: Seed, storeId: StoreTypeId, catNames: string[]): Product {
  const sku = `${storeId.slice(0, 2).toUpperCase()}-${rnd(1000, 9999)}`;
  const barcode = `${rnd(600, 699)}${rnd(1000000000, 9999999999)}`;
  const variants = (seed.variants ?? []).map((v, i) => ({
    id: `v-${sku}-${i}`, label: v.label, price: v.price, cost: seed.cost, stock: v.stock,
    imei: v.imei, imei2: v.imei2, condition: v.condition ?? seed.condition,
  }));
  return {
    id: nid('p'), name: seed.name, nameEn: seed.nameEn, sku, barcode,
    category: catNames[seed.cat], brand: seed.brand, cost: seed.cost, price: seed.price,
    unit: seed.unit, stock: seed.variants ? seed.variants.reduce((s, v) => s + v.stock, 0) : seed.stock,
    reorderLevel: Math.max(10, Math.round(seed.sold / 25)), sold: seed.sold,
    expiry: seed.expiry, batch: seed.batch, serial: seed.serial, warrantyMonths: seed.warrantyMonths,
    condition: seed.condition, storage: seed.storage, ram: seed.ram, sizes: seed.sizes,
    colors: seed.colors, season: seed.season, prescription: seed.prescription, specs: seed.specs, variants,
  };
}


const names = ['فهد العتيبي', 'نورة السالم', 'محمد الأحمد', 'هند القحطاني', 'سلطان الغامدي', 'ريم الدوسري'];
export function getSeedCustomers(): Customer[] {
  return names.map((n, i) => ({ id: `c${i + 1}`, name: n, phone: `05${rnd(10000000, 99999999)}`, balance: i < 3 ? rnd(150, 2400) : 0 }));
}

export function getSeedSuppliers(): Supplier[] {
  return [
    { id: 's1', name: 'شركة التوريدات الحديثة', phone: '0112345678', balance: 18450 },
    { id: 's2', name: 'مؤسسة النخبة التجارية', phone: '0119876543', balance: 7200 },
    { id: 's3', name: 'المصادر العالمية للتجارة', phone: '0124567890', balance: 0 },
  ];
}

const EXP_CATS = ['إيجار', 'رواتب', 'كهرباء ومياه', 'صيانة', 'تسويق', 'مصاريف تشغيلية'];

export function getSeedExpenses(): Expense[] {
  const out: Expense[] = [];
  for (let d = 0; d < 8; d++) {
    const date = new Date(2026, 11, 8 - d);
    for (let e = 0; e < rnd(1, 3); e++) {
      out.push({
        id: nid('ex'), date: date.toISOString(),
        category: EXP_CATS[rnd(0, EXP_CATS.length - 1)],
        amount: rnd(120, 3200),
      });
    }
  }
  return out;
}

export function getSeedSales(products: Product[]): Sale[] {
  const out: Sale[] = [];
  const methods: ('cash' | 'card' | 'credit')[] = ['cash', 'card', 'credit'];
  for (let d = 0; d < 14; d++) {
    const date = new Date(2026, 11, 8 - d);
    const perDay = d === 0 ? rnd(6, 9) : rnd(3, 8);
    for (let s = 0; s < perDay; s++) {
      const lines: CartLine[] = [];
      const lineCount = rnd(1, 4);
      for (let l = 0; l < lineCount; l++) {
        const p = products[rnd(0, products.length - 1)];
        if (!p) continue;
        const qty = rnd(1, 3);
        lines.push({ productId: p.id, name: p.name, price: p.price, cost: p.cost, qty, unit: p.unit, discount: 0 });
      }
      const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
      const discount = rnd(0, 5) > 4 ? Math.round(subtotal * 0.05) : 0;
      const tax = Math.round((subtotal - discount) * 0.15 * 100) / 100;
      const total = subtotal - discount + tax;
      const hour = [10, 12, 13, 16, 17, 18, 19, 19, 20, 20, 21, 22][rnd(0, 11)];
      out.push({
        id: `INV-202612${String(8 - d).padStart(2, '0')}-${s + 1}`,
        date: date.toISOString(), hour, branchId: rnd(1, 3) > 2 ? 'b2' : 'b1',
        cashierId: rnd(0, 1) ? 'u3' : 'u4',
        lines, subtotal, discount, tax, total,
        payments: [{ method: methods[rnd(0, 2)], amount: total }],
        status: 'completed',
      });
    }
  }
  return out;
}

export function getSeedJournal(): JournalEntry[] {
  return [
    { id: 'je1', date: new Date(2026, 11, 8).toISOString(), ref: 'INV-20261208-1', description: 'مبيعات نقدية اليوم', lines: [
      { account: 'الصندوق (نقدية)', debit: 1150, credit: 0 }, { account: 'إيرادات المبيعات', debit: 0, credit: 1000 }, { account: 'ضريبة القيمة المضافة', debit: 0, credit: 150 }] },
    { id: 'je2', date: new Date(2026, 11, 7).toISOString(), ref: 'PO-114', description: 'شراء بضاعة من المورد بالأجل', lines: [
      { account: 'المخزون', debit: 8700, credit: 0 }, { account: 'ذمم الموردين', debit: 0, credit: 8700 }] },
    { id: 'je3', date: new Date(2026, 11, 6).toISOString(), ref: 'EXP-88', description: 'سداد فاتورة الكهرباء', lines: [
      { account: 'مصروف الكهرباء', debit: 1450, credit: 0 }, { account: 'الصندوق (نقدية)', debit: 0, credit: 1450 }] },
  ];
}

export function getSeedPurchaseOrders(): PurchaseOrder[] {
  return [
    { id: 'PO-116', supplierId: 's1', date: new Date(2026, 11, 7).toISOString(), items: 12, total: 8700, status: 'pending' },
    { id: 'PO-115', supplierId: 's2', date: new Date(2026, 11, 5).toISOString(), items: 6, total: 3200, status: 'pending' },
    { id: 'PO-114', supplierId: 's1', date: new Date(2026, 11, 2).toISOString(), items: 18, total: 12400, status: 'received' },
  ];
}

export function getSeedMovements(products: Product[]): StockMovement[] {
  return products.slice(0, 6).map((p, i) => ({
    id: `mv${i}`, date: new Date(2026, 11, 8 - i).toISOString(), productId: p.id,
    type: (['in', 'out', 'damaged', 'audit'] as const)[i % 4], qty: rnd(1, 20),
    note: i % 4 === 2 ? 'تلف بالتخزين' : undefined,
  }));
}

export function getSeedRepairs(storeId: StoreTypeId): RepairTicket[] {
  if (storeId !== 'mobile') return [];
  return [
    { id: 'RT-101', device: 'آيفون 13 — شاشة مكسورة', issue: 'تغيير شاشة', tech: 'يوسف الأنصاري', status: 0, date: new Date(2026, 11, 6).toISOString() },
    { id: 'RT-102', device: 'جالكسي S22 — لا يشحن', issue: 'تغيير سوكت شحن', tech: 'يوسف الأنصاري', status: 1, date: new Date(2026, 11, 7).toISOString() },
    { id: 'RT-103', device: 'لابتوب HP — بطارية', issue: 'استبدال بطارية', tech: 'عمر قاسم', status: 2, date: new Date(2026, 11, 8).toISOString() },
  ];
}

export function getSeedDeliveries(storeId: StoreTypeId): DeliveryOrder[] {
  if (storeId !== 'electronics') return [];
  return [
    { id: 'DL-201', customer: 'فهد العتيبي', item: 'مكيف سبليت 2 طن — تركيب', status: 0, date: new Date(2026, 11, 9).toISOString() },
    { id: 'DL-202', customer: 'نورة السالم', item: 'ثلاجة نوفروست — توصيل فقط', status: 1, date: new Date(2026, 11, 8).toISOString() },
    { id: 'DL-203', customer: 'محمد الأحمد', item: 'تلفزيون 55 بوصة — تركيب حائط', status: 2, date: new Date(2026, 11, 7).toISOString() },
  ];
}
