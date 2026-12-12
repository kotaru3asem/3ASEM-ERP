/*
# Create 3ASEM-ERP tables (single-tenant retail suite, no auth)

1. Plain-English explanation
   This migration creates the persistent storage for the 3ASEM-ERP retail
   management app: products, sales invoices, staff members (with their
   secret passcodes), expense records, and app-level settings. The app
   previously kept all data in memory; these tables let every device keep
   the same data after a reload.

2. New Tables
   - `products`: one row per sellable item, includes industry-specific
     fields (imei, serial, sizes, colors, expiry, batch, prescription,
     specs) as JSONB/text columns; `variants` holds size/color/device
     variants as JSONB.
   - `sales`: one row per completed invoice; `lines` and `payments` JSONB.
   - `staff`: employees with role, active flag, and 4-6 digit `passcode`.
   - `expenses`: business expenses by category.
   - `app_settings`: key/value store for designer panel settings, theme
     accent, disabled store types, edited texts, branches.

3. Security
   - RLS enabled on every table.
   - The app has no sign-in screen, so all policies target
     `anon, authenticated` (intentionally shared single-tenant data).
   - Four separate CRUD policies per table, no FOR ALL.
   - Full CRUD grants to `anon, authenticated` matching those policies.

4. Notes
   - Store ids are the app's own string ids (p-5001, u3, INV-...), so no
     foreign keys to auth.users exist.
   - `app_settings.key` is unique for upsert convenience.
*/

CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  store_type text NOT NULL,
  name text NOT NULL,
  name_en text NOT NULL DEFAULT '',
  sku text NOT NULL DEFAULT '',
  barcode text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  brand text,
  cost numeric NOT NULL DEFAULT 0,
  price numeric NOT NULL DEFAULT 0,
  unit text NOT NULL DEFAULT 'قطعة',
  stock integer NOT NULL DEFAULT 0,
  reorder_level integer NOT NULL DEFAULT 10,
  sold integer NOT NULL DEFAULT 0,
  expiry text,
  batch text,
  imei text,
  imei2 text,
  serial text,
  warranty_months integer,
  condition text,
  storage text,
  ram text,
  sizes jsonb,
  colors jsonb,
  season text,
  prescription boolean DEFAULT false,
  specs jsonb,
  variants jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sales (
  id text PRIMARY KEY,
  store_type text NOT NULL,
  date timestamptz NOT NULL DEFAULT now(),
  hour integer NOT NULL DEFAULT 0,
  branch_id text NOT NULL DEFAULT 'b1',
  cashier_id text NOT NULL DEFAULT 'u3',
  lines jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal numeric NOT NULL DEFAULT 0,
  discount numeric NOT NULL DEFAULT 0,
  tax numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  payments jsonb NOT NULL DEFAULT '[]'::jsonb,
  customer_name text,
  status text NOT NULL DEFAULT 'completed'
);

CREATE TABLE IF NOT EXISTS staff (
  id text PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL,
  phone text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  sales numeric NOT NULL DEFAULT 0,
  passcode text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS expenses (
  id text PRIMARY KEY,
  date timestamptz NOT NULL DEFAULT now(),
  category text NOT NULL DEFAULT '',
  amount numeric NOT NULL DEFAULT 0,
  note text
);

CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- indexes for frequent lookups
CREATE INDEX IF NOT EXISTS idx_products_store ON products(store_type);
CREATE INDEX IF NOT EXISTS idx_sales_store ON sales(store_type);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(date);

-- RLS on every table
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- grants (matches policies below; app is intentionally shared, no sign-in)
GRANT SELECT, INSERT, UPDATE, DELETE ON products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON sales TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON staff TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON expenses TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON app_settings TO anon, authenticated;

-- products
DROP POLICY IF EXISTS "products_select" ON products;
CREATE POLICY "products_select" ON products FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "products_insert" ON products;
CREATE POLICY "products_insert" ON products FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "products_update" ON products;
CREATE POLICY "products_update" ON products FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "products_delete" ON products;
CREATE POLICY "products_delete" ON products FOR DELETE TO anon, authenticated USING (true);

-- sales
DROP POLICY IF EXISTS "sales_select" ON sales;
CREATE POLICY "sales_select" ON sales FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "sales_insert" ON sales;
CREATE POLICY "sales_insert" ON sales FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "sales_update" ON sales;
CREATE POLICY "sales_update" ON sales FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "sales_delete" ON sales;
CREATE POLICY "sales_delete" ON sales FOR DELETE TO anon, authenticated USING (true);

-- staff
DROP POLICY IF EXISTS "staff_select" ON staff;
CREATE POLICY "staff_select" ON staff FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "staff_insert" ON staff;
CREATE POLICY "staff_insert" ON staff FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "staff_update" ON staff;
CREATE POLICY "staff_update" ON staff FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "staff_delete" ON staff;
CREATE POLICY "staff_delete" ON staff FOR DELETE TO anon, authenticated USING (true);

-- expenses
DROP POLICY IF EXISTS "expenses_select" ON expenses;
CREATE POLICY "expenses_select" ON expenses FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "expenses_insert" ON expenses;
CREATE POLICY "expenses_insert" ON expenses FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "expenses_update" ON expenses;
CREATE POLICY "expenses_update" ON expenses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "expenses_delete" ON expenses;
CREATE POLICY "expenses_delete" ON expenses FOR DELETE TO anon, authenticated USING (true);

-- app_settings
DROP POLICY IF EXISTS "settings_select" ON app_settings;
CREATE POLICY "settings_select" ON app_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "settings_insert" ON app_settings;
CREATE POLICY "settings_insert" ON app_settings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "settings_update" ON app_settings;
CREATE POLICY "settings_update" ON app_settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "settings_delete" ON app_settings;
CREATE POLICY "settings_delete" ON app_settings FOR DELETE TO anon, authenticated USING (true);
