# Project memory

## Product intent & audience

- "Neon Retail" — enterprise multi-industry Retail Management / POS / ERP / Inventory web app, branded **3ASEM-ERP**. Audience: retail owners/managers in Arabic-speaking markets (Gulf/Yemen context: SAR/AED/YER currencies); Arabic-first (RTL default) with English toggle.
- Core differentiator: Store-Type Engine — industry selection reconfigures schema, POS fields, inventory attributes, KPIs, and UI accents app-wide. **5 switchable store types** ("المحلات الخمسة").
- **Store-lock model (settled)**: merchants are pinned to their store — no switch UI anywhere for them. Only the designer can navigate stores, via Designer Panel (passcode 1122) → "المحلات الخمسة" tab with quick-switch bar, hidden from merchants.
- Designer Panel is the most important homepage icon; passcode **1122** (never store codes in memory).
- Supabase backend: tables for products, invoices, employees (secret codes), expenses, app settings; loads saved data on first run, auto-persists every change; rich bilingual mock data seeds DB on first use.
- Homepage texts (app name, description, thank-you message) are editable from Designer Panel and persisted to DB so they appear on all devices; used on homepage and invoice message.

## Brand personality & voice

- Ultra-modern premium "Glass-Neon 3D" identity: deep obsidian dark theme, frosted glass panels, neon accents; bilingual Arabic-primary copy.
- Smooth fade/transition animations for navigation, card appearances, icons.

## Visual design & UX direction

- Dark background `#090A0F`; glass panels (`backdrop-blur`, `bg-white/5`, glowing borders); neon accents per industry: Cyber Cyan `#00F0FF`, Electric Violet `#7000FF`, Emerald Pulse `#00FFA3`.
- **Day mode ("pearl neon") now implemented**: page, sidebar, and header turn pearl white; all text tones flip to dark and stay fully visible. A conflicting/duplicate dark-mode type definition was fixed so the palette map works reliably.
- Typography: Tajawal (Arabic), Plus Jakarta Sans (numbers/English).
- Store-type cards: 3D tilt on mouse movement (Framer Motion), continuously rotating neon border edges, blurred halo, large rounded corners, per-industry accents.
- **"3ASEM-ERP" wordmark (fixed design)**: light white letters with animated neon edges alternating cyan/violet; dark readable variant in day mode. Avoid `background-clip: text` with transparent fill (hides letters in some browsers); use neon stroke + animated glow.
- POS split-screen (product grid/search left, receipt right; search by name/barcode/SKU/IMEI/serial); thermal 80mm receipt preview + WhatsApp send.
- Staggered lists, page transitions, skeletons, micro-interactions.

## Decisions, constraints & rationale

- Stack: Vite + React (TypeScript) + Tailwind; Framer Motion; lucide-react icons only (per `.bolt/prompt`); `@/` alias → `src/`; Supabase client; **jszip** for source-archive download.
- Industry feature flags: Grocery (expiry, batch, weight), Fashion (size/color matrix, seasons, brands, variant barcodes), Electronics (serials, warranty, specs, delivery), Mobile (IMEI 1&2, condition, storage/RAM, repair tickets — technician role), plus Clothing/Shoes/Pharmacy attributes.
- RBAC: Owner, Store Manager, Cashier, Warehouse Keeper, Accountant, Mobile Technician; per-section permissions; Supabase RLS maps to these roles (no auth layer).
- Access codes: per-employee secret codes, editable in Staff page and Designer Panel ("Employee Codes" tab); codes sync to Supabase. (Default codes intentionally not stored here.)
- Payments: cash, card/Mada, split, customer credit; hold/resume cart; quick discounts; currency selector (SAR/AED/USD/YER) with live conversion; dynamic VAT; VAT reports with PDF/Excel export.
- Built modules: Dashboard, POS, Inventory, Accounting (P&L, journal entries, expenses, VAT report), Staff/RBAC, Settings.
- **Designer Panel — "إعدادات شاملة" tab**: download main source file; download full `3ASEM-ERP-source.zip` via jszip. Note: reads files from dev environment; works fully in dev, may not after final publish.
- **Store Settings — "إدارة بيانات المتجر"**: reset all data to demo templates; copy current store's data as fresh start. Both persist via Supabase. (Store-switch tab removed from per-store Settings.)
- **Printer connection settings**, per store: BLE, classic Bluetooth, Wi-Fi/network, wired USB, each with status indicator; serves receipt and barcode printers.
- **Crash hardening (settled)**: all page entry / store-ID assumptions use fallback values instead of unsafe non-null assertions — replaced across 6 files so unexpected store IDs can't crash any merchant page (Dashboard, POS, Inventory, Sections, Staff, Settings).
- Recently fixed: black screen on store entry (missing Lucide icon import in sidebar + duplicate/conflicting dark-mode type definition); POS crash from missing store-type icon mapping; Settings build error; dashboard unused imports; BLE label typo; wordmark transparency issue; removed all merchant store-switch entry points.
- Deployment: publishing via Bolt's Publish button (custom short domain chosen there).

## Open questions & assumptions

- Supabase integration unverified end-to-end; FX rates static/mock; no auth layer — store-lock is UI-level only, so without auth a device/user could reach other stores via state manipulation. Designer mode persistence across sessions/devices unclear.
- Still pending: Eastern Arabic numerals (١-٢-٣), scroll-hiding header, dual Hijri/Gregorian calendar fix, color theme picker, Download App/Barcode dashboard features, RBAC per-section validation, dark/light toggle UI entry point.
- Printer settings are UI-level; hardware pairing unimplemented. Receipt print/WhatsApp preview-only. VAT rates per country and scanner integration unaddressed.
- Source-download feature limited to dev environment (see note above).
- Deployment short domain availability unverified; user has not confirmed publishing.