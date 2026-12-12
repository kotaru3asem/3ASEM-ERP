import type { StoreTypeId, LocalText, RoleId, Lang } from './types';

export interface SectionDef {
  id: string;
  name: LocalText;
  desc: LocalText;
  icon: string; // lucide icon name key
}

export interface StoreTypeConfig {
  id: StoreTypeId;
  name: LocalText;
  tagline: LocalText;
  accent: string;
  accent2: string;
  features: LocalText[];
  categories: LocalText[];
  units: LocalText[];
  dashboardKpis: ('revenue' | 'profit' | 'transactions' | 'expiry' | 'warranty' | 'repairs' | 'seasonal' | 'imei' | 'prescription' | 'delivery' | 'sizes')[];
  sections: SectionDef[];
}

export const STORE_TYPES: StoreTypeConfig[] = [
  {
    id: 'mobile',
    name: { ar: 'الجوالات والكمبيوترات والبلايستيشن', en: 'Phones, Computers & PlayStation' },
    tagline: { ar: 'تتبع IMEI، أجهزة، صيانة، وأكسسوارات', en: 'IMEI tracking, devices, repairs & accessories' },
    accent: '0 240 255',
    accent2: '112 0 255',
    features: [
      { ar: 'تتبع IMEI 1 و IMEI 2 لكل جهاز', en: 'IMEI 1 & IMEI 2 per device' },
      { ar: 'حالة الجهاز (جديد / مستعمل)', en: 'Device condition (New / Used)' },
      { ar: 'تذاكر صيانة وإصلاح', en: 'Maintenance & repair tickets' },
      { ar: 'سعات تخزين وذاكرة لكل جهاز', en: 'Storage & RAM variants' },
    ],
    categories: [
      { ar: 'هواتف ذكية', en: 'Smartphones' },
      { ar: 'حواسيب ولابتوب', en: 'Laptops & PCs' },
      { ar: 'بلايستيشن وألعاب', en: 'PlayStation & Gaming' },
      { ar: 'سماعات', en: 'Headphones' },
      { ar: 'شواحن وكوابل', en: 'Chargers & Cables' },
      { ar: 'أغطية وحماية', en: 'Cases & Protection' },
      { ar: 'ساعات ذكية', en: 'Smartwatches' },
    ],
    units: [
      { ar: 'قطعة', en: 'Piece' },
      { ar: 'علبة', en: 'Box' },
    ],
    dashboardKpis: ['revenue', 'profit', 'imei', 'repairs', 'transactions'],
    sections: [
      { id: 'pos', name: { ar: 'نقطة البيع الذكية', en: 'Smart POS' }, desc: { ar: 'بيع سريع بالباركود و IMEI مع فاتورة فورية', en: 'Fast barcode/IMEI sales with instant receipt' }, icon: 'scan' },
      { id: 'inventory', name: { ar: 'إدارة الأجهزة والمخزون', en: 'Devices & Inventory' }, desc: { ar: 'أجهزة بـ IMEI ومواصفات كاملة لكل منتج', en: 'Devices with IMEI and full specs' }, icon: 'boxes' },
      { id: 'repairs', name: { ar: 'تذاكر الصيانة والإصلاح', en: 'Repair Tickets' }, desc: { ar: 'متابعة أجهزة الزبائن من الاستلام إلى التسليم', en: 'Track customer devices intake to delivery' }, icon: 'wrench' },
      { id: 'tradein', name: { ar: 'الأجهزة المستعملة (تريدي إن)', en: 'Trade-In & Used Devices' }, desc: { ar: 'استلام واستيراد أجهزة مستعملة بفحص الحالة', en: 'Used device intake with condition check' }, icon: 'repeat' },
      { id: 'warranty', name: { ar: 'الضمانات والتأمين', en: 'Warranty & Insurance' }, desc: { ar: 'سجل ضمان كل جهاز مباع وتواريخ انتهائه', en: 'Warranty records per sold device' }, icon: 'shield' },
      { id: 'accounting', name: { ar: 'المحاسبة والمالية', en: 'Accounting & Finance' }, desc: { ar: 'قيود يومية، مصروفات، أرباح وخسائر وضريبة', en: 'Journal, expenses, P&L and VAT' }, icon: 'calc' },
      { id: 'staff', name: { ar: 'الموظفون والأدوار', en: 'Staff & Roles' }, desc: { ar: 'صلاحيات الكاشير والفني ومدير المتجر', en: 'Cashier, technician and manager roles' }, icon: 'users' },
      { id: 'settings', name: { ar: 'الإعدادات والفروع', en: 'Settings & Branches' }, desc: { ar: 'الفروع والضريبة والعملة وقوالب الفاتورة', en: 'Branches, VAT, currency, receipts' }, icon: 'settings' },
    ],
  },
  {
    id: 'electronics',
    name: { ar: 'الكهربائيات والإلكترونيات', en: 'Electronics & Appliances' },
    tagline: { ar: 'أرقام تسلسلية، ضمانات، وتركيب وتوصيل', en: 'Serials, warranties, installation & delivery' },
    accent: '112 0 255',
    accent2: '0 240 255',
    features: [
      { ar: 'تتبع الرقم التسلسلي (S/N)', en: 'Serial number tracking (S/N)' },
      { ar: 'فترات ضمان لكل جهاز', en: 'Warranty periods per device' },
      { ar: 'طلبات تركيب وتوصيل', en: 'Installation & delivery orders' },
      { ar: 'جدول مواصفات فنية', en: 'Technical specs table' },
    ],
    categories: [
      { ar: 'تلفزيونات وشاشات', en: 'TVs & Displays' },
      { ar: 'ثلاجات وغسالات', en: 'Refrigerators & Washers' },
      { ar: 'أجهزة تكييف', en: 'Air Conditioners' },
      { ar: 'حواسيب وملحقات', en: 'Computers & Peripherals' },
      { ar: 'أدوات كهربائية', en: 'Power Tools' },
      { ar: 'إضاءة ولمبات', en: 'Lighting' },
    ],
    units: [
      { ar: 'قطعة', en: 'Piece' },
      { ar: 'كرتون', en: 'Carton' },
    ],
    dashboardKpis: ['revenue', 'profit', 'warranty', 'delivery', 'transactions'],
    sections: [
      { id: 'pos', name: { ar: 'نقطة البيع الذكية', en: 'Smart POS' }, desc: { ar: 'بيع بالتقسيط والدفع الآجل والبطاقة', en: 'Cash, card, installment sales' }, icon: 'scan' },
      { id: 'inventory', name: { ar: 'إدارة المخزون والأجهزة', en: 'Appliances Inventory' }, desc: { ar: 'كل جهاز برقم تسلسلي وضمان', en: 'Every unit with serial & warranty' }, icon: 'boxes' },
      { id: 'delivery', name: { ar: 'التركيب والتوصيل', en: 'Installation & Delivery' }, desc: { ar: 'جدولة فنيي التركيب ومتابعة الطلبات', en: 'Schedule technicians and track orders' }, icon: 'truck' },
      { id: 'warranty', name: { ar: 'الضمان ومراكز الخدمة', en: 'Warranty & Service Centers' }, desc: { ar: 'مطالبات الضمان وسجل الصيانة', en: 'Warranty claims & service log' }, icon: 'shield' },
      { id: 'accounting', name: { ar: 'المحاسبة والمالية', en: 'Accounting & Finance' }, desc: { ar: 'أرباح وخسائر ومصروفات وقيود', en: 'P&L, expenses and journal' }, icon: 'calc' },
      { id: 'staff', name: { ar: 'الموظفون والأدوار', en: 'Staff & Roles' }, desc: { ar: 'إدارة الفنيين والكاشيرات والمندوبين', en: 'Manage technicians, cashiers, drivers' }, icon: 'users' },
      { id: 'settings', name: { ar: 'الإعدادات والفروع', en: 'Settings & Branches' }, desc: { ar: 'إعدادات المتجر والضريبة والفروع', en: 'Store, VAT and branch settings' }, icon: 'settings' },
    ],
  },
  {
    id: 'clothing',
    name: { ar: 'محل الملابس', en: 'Clothing Store' },
    tagline: { ar: 'مصفوفة مقاسات وألوان، ومجموعات موسمية', en: 'Size/color matrix & season collections' },
    accent: '255 56 160',
    accent2: '112 0 255',
    features: [
      { ar: 'مصفوفة المقاسات (S — XL)', en: 'Size matrix (S—XL)' },
      { ar: 'الألوان والمجموعات الموسمية', en: 'Colors & seasonal collections' },
      { ar: 'باركود لكل متغير', en: 'Per-variant barcodes' },
      { ar: 'تصفية حسب الماركة', en: 'Brand filtering' },
    ],
    categories: [
      { ar: 'رجالي', en: 'Men' },
      { ar: 'حريمي', en: 'Women' },
      { ar: 'أطفال', en: 'Kids' },
      { ar: 'رياضي', en: 'Sportswear' },
      { ar: 'عبايات وثياب', en: 'Abayas & Dresses' },
      { ar: 'إكسسوارات', en: 'Accessories' },
    ],
    units: [
      { ar: 'قطعة', en: 'Piece' },
      { ar: 'درزن', en: 'Dozen' },
    ],
    dashboardKpis: ['revenue', 'profit', 'seasonal', 'sizes', 'transactions'],
    sections: [
      { id: 'pos', name: { ar: 'نقطة البيع الذكية', en: 'Smart POS' }, desc: { ar: 'بيع سريع مع اختيار المقاس واللون', en: 'Quick sales with size/color picker' }, icon: 'scan' },
      { id: 'inventory', name: { ar: 'إدارة القطع والمخزون', en: 'Garments & Inventory' }, desc: { ar: 'كل قطعة بالمقاسات والألوان المتاحة', en: 'Per-item sizes and color stock' }, icon: 'boxes' },
      { id: 'seasons', name: { ar: 'المجموعات الموسمية', en: 'Season Collections' }, desc: { ar: 'صيف وشتاء وخريف بتحليلات مبيعات', en: 'Summer/winter lines with sales analytics' }, icon: 'calendar' },
      { id: 'loyalty', name: { ar: 'ولاء الزبائن', en: 'Customer Loyalty' }, desc: { ar: 'نقاط ومكافآت وتفضيلات المقاسات', en: 'Points, rewards, size preferences' }, icon: 'heart' },
      { id: 'accounting', name: { ar: 'المحاسبة والمالية', en: 'Accounting & Finance' }, desc: { ar: 'أرباح وخسائر ومصروفات وقيود', en: 'P&L, expenses and journal' }, icon: 'calc' },
      { id: 'staff', name: { ar: 'الموظفون والأدوار', en: 'Staff & Roles' }, desc: { ar: 'الكاشيرات ومدير المعرض', en: 'Cashiers and showroom manager' }, icon: 'users' },
      { id: 'settings', name: { ar: 'الإعدادات والفروع', en: 'Settings & Branches' }, desc: { ar: 'إعدادات المعرض والضريبة والفروع', en: 'Showroom, VAT and branches' }, icon: 'settings' },
    ],
  },
  {
    id: 'shoes',
    name: { ar: 'محل الأحذية والحقائب', en: 'Shoes & Bags Store' },
    tagline: { ar: 'مقاسات 38-46، ماركات، وحقائب لكل مناسبة', en: 'Sizes 38-46, brands & bags for every occasion' },
    accent: '255 184 0',
    accent2: '255 72 130',
    features: [
      { ar: 'مقاسات أوروبية 38 — 46', en: 'EU sizes 38 — 46' },
      { ar: 'حقائب رجالية وحريمي وأطفال', en: 'Men, women & kids bags' },
      { ar: 'باركود لكل مقاس ولون', en: 'Barcode per size & color' },
      { ar: 'ماركات عالمية ومحلية', en: 'Global & local brands' },
    ],
    categories: [
      { ar: 'أحذية رجالية', en: 'Men Shoes' },
      { ar: 'أحذية حريمي', en: 'Women Shoes' },
      { ar: 'أحذية أطفال', en: 'Kids Shoes' },
      { ar: 'أحذية رياضية', en: 'Sneakers' },
      { ar: 'حقائب', en: 'Bags' },
      { ar: 'محافظ وأحزمة', en: 'Wallets & Belts' },
    ],
    units: [
      { ar: 'زوج', en: 'Pair' },
      { ar: 'قطعة', en: 'Piece' },
    ],
    dashboardKpis: ['revenue', 'profit', 'sizes', 'seasonal', 'transactions'],
    sections: [
      { id: 'pos', name: { ar: 'نقطة البيع الذكية', en: 'Smart POS' }, desc: { ar: 'بيع سريع مع مصفاة المقاس والماركة', en: 'Quick sales with size & brand filters' }, icon: 'scan' },
      { id: 'inventory', name: { ar: 'إدارة المخزون بالمقاسات', en: 'Size-based Inventory' }, desc: { ar: 'كمية كل مقاس ولون على حدة', en: 'Per size and color quantities' }, icon: 'boxes' },
      { id: 'brands', name: { ar: 'الماركات والموديلات', en: 'Brands & Models' }, desc: { ar: 'أداء كل ماركة ونسبة مبيعاتها', en: 'Brand performance and share' }, icon: 'tag' },
      { id: 'seasons', name: { ar: 'التشكيلات الجديدة', en: 'New Collections' }, desc: { ar: 'إطلاقات الموسم وأقوى الموديلات', en: 'Season launches and best sellers' }, icon: 'calendar' },
      { id: 'accounting', name: { ar: 'المحاسبة والمالية', en: 'Accounting & Finance' }, desc: { ar: 'أرباح وخسائر ومصروفات وقيود', en: 'P&L, expenses and journal' }, icon: 'calc' },
      { id: 'staff', name: { ar: 'الموظفون والأدوار', en: 'Staff & Roles' }, desc: { ar: 'الكاشيرات ومسؤول المعرض', en: 'Cashiers and showroom lead' }, icon: 'users' },
      { id: 'settings', name: { ar: 'الإعدادات والفروع', en: 'Settings & Branches' }, desc: { ar: 'إعدادات المتجر والضريبة والفروع', en: 'Store, VAT and branches' }, icon: 'settings' },
    ],
  },
  {
    id: 'pharmacy',
    name: { ar: 'الصيدلية', en: 'Pharmacy' },
    tagline: { ar: 'أدوية بوصفة، بدائل، وتنبيهات صلاحية', en: 'Prescriptions, alternatives & expiry alerts' },
    accent: '255 92 92',
    accent2: '255 184 0',
    features: [
      { ar: 'صرف بوصفة طبية', en: 'Prescription dispensing' },
      { ar: 'بدائل دوائية بنفس المادة الفعالة', en: 'Alternatives by active ingredient' },
      { ar: 'تنبيهات صلاحية قريبة', en: 'Near-expiry alerts' },
      { ar: 'مستحضرات تجميل وعناية', en: 'Cosmetics & care products' },
    ],
    categories: [
      { ar: 'أدوية بوصفة', en: 'Prescription' },
      { ar: 'مسكنات وخوافض حرارة', en: 'Pain & Fever' },
      { ar: 'مضادات حيوية', en: 'Antibiotics' },
      { ar: 'فيتامينات ومكملات', en: 'Vitamins & Supplements' },
      { ar: 'عناية بالبشرة', en: 'Skin Care' },
      { ar: 'مستلزمات طبية', en: 'Medical Supplies' },
    ],
    units: [
      { ar: 'علبة', en: 'Box' },
      { ar: 'شريط', en: 'Strip' },
      { ar: 'قطعة', en: 'Piece' },
    ],
    dashboardKpis: ['revenue', 'profit', 'expiry', 'prescription', 'transactions'],
    sections: [
      { id: 'pos', name: { ar: 'نقطة البيع والصرف', en: 'POS & Dispensing' }, desc: { ar: 'صرف سريع مع رابط وصفة إلكترونية', en: 'Fast dispensing linked to e-prescription' }, icon: 'scan' },
      { id: 'inventory', name: { ar: 'إدارة الأدوية والمخزون', en: 'Medicines & Inventory' }, desc: { ar: 'تواريخ صلاحية وتشغيلات لكل علبة', en: 'Expiry & batch per box' }, icon: 'boxes' },
      { id: 'prescriptions', name: { ar: 'الوصفات الطبية', en: 'Prescriptions' }, desc: { ar: 'سجل الوصفات المستلمة والصرف', en: 'Received prescriptions & dispensing' }, icon: 'clipboard' },
      { id: 'expiry', name: { ar: 'الصلاحية والإرجاع', en: 'Expiry & Returns' }, desc: { ar: 'أقرب تواريخ انتهاء وخطة الصرف', en: 'Nearest expiries & dispense plan' }, icon: 'alert' },
      { id: 'accounting', name: { ar: 'المحاسبة والمالية', en: 'Accounting & Finance' }, desc: { ar: 'أرباح وخسائر ومصروفات وقيود', en: 'P&L, expenses and journal' }, icon: 'calc' },
      { id: 'staff', name: { ar: 'الموظفون والأدوار', en: 'Staff & Roles' }, desc: { ar: 'صيدلي ومساعد صيدلي وكاشير', en: 'Pharmacist, assistant, cashier' }, icon: 'users' },
      { id: 'settings', name: { ar: 'الإعدادات والفروع', en: 'Settings & Branches' }, desc: { ar: 'إعدادات الصيدلية والضريبة', en: 'Pharmacy and VAT settings' }, icon: 'settings' },
    ],
  },
];

export const ROLE_LABELS: Record<RoleId, LocalText> = {
  owner: { ar: 'مالك', en: 'Owner' },
  manager: { ar: 'مدير متجر', en: 'Store Manager' },
  cashier: { ar: 'كاشير', en: 'Cashier' },
  warehouse: { ar: 'أمين مستودع', en: 'Warehouse Keeper' },
  accountant: { ar: 'محاسب', en: 'Accountant' },
  technician: { ar: 'فني صيانة', en: 'Technician' },
};

export const CURRENCIES = [
  { code: 'SAR', ar: 'ريال سعودي', symbol: { ar: 'ر.س', en: 'SAR' }, rate: 1 },
  { code: 'AED', ar: 'درهم إماراتي', symbol: { ar: 'د.إ', en: 'AED' }, rate: 0.979 },
  { code: 'USD', ar: 'دولار أمريكي', symbol: { ar: '$', en: 'USD' }, rate: 0.267 },
  { code: 'YER', ar: 'ريال يمني', symbol: { ar: 'ر.ي', en: 'YER' }, rate: 66.5 },
];

export const t = (l: LocalText, lang: Lang) => l[lang];
