# Caterer Command — Shahi Dastarkhwan Caterers

A complete working web app for an independent wedding caterer: deg costing,
multi-venue delivery and staff. Built locally with React + Vite + Tailwind.
Data persists in localStorage — no backend needed.

## Run it

```bash
npm install
npm run dev      # dev server
npm run build    # production build -> dist/
npm run preview  # serve the production build
```

## What is inside (all 24 features)

Dashboard · Events (full CRUD, cancel/reschedule, double-submit protection) ·
Clients (CNIC collected at booking, verification status, archive keeps ledger) ·
Menus & dishes (per-deg recipes, servings per deg) · Deg planner (degs =
ceil(guests ÷ servings per deg × (1 + buffer%))) · Kitchen production board
(shortfall flagged red, dispatch blocked while short) · Per-head true costing
· Same-day board (one team = one venue, one vehicle = one delivery — overlaps
rejected with the conflicting event named) · Vehicles & dispatch · Staff &
self-marking attendance · Payments & printable receipts (print CSS) · Client
ledger & ageing (0–30 / 31–60 / 60+) · Overdue & defaulter WhatsApp reminders ·
Stock & pantry (low-stock alerts, demand check) · Suppliers & payables ·
Crockery (owned/hired/damaged, return status) · Money & P&L · Expenses ·
Reminders · Reports (9 polished HTML-table exports, never raw JSON) ·
Settings (owner-only: shop, buffer %, rates, Groq key field, backup, demo
reset) · Roles (Owner / Manager / Client view) · Caterer Chat (answers from
live app data; Groq key optional, never stored in code).

## Demo data — verification targets (all reconcile)

Shahi Dastarkhwan Caterers, 8 events over 2 weekends, 12 staff (4 cooks +
8 waiters), 3 vehicles.

- Total quoted **Rs 3,462,500** = collected **Rs 2,255,000** + outstanding **Rs 1,207,500**
- Total cost **Rs 2,629,500** (ingredients 1,956,000 + staff 342,500 + transport 196,200 + crockery 134,800)
- Profit **Rs 833,000**
- Top outstanding: Baraat 12 Dec (900 guests) **Rs 310,000**
- Low-margin flags: home Mehndi 5 Dec **13.3%**, Nikkah 12 Dec **14.5%**
- 800-guest Baraat = **16 biryani degs** (55 servings/deg + 5% buffer)

## Verification

```bash
node scripts/verify.mjs   # 50 logic checks — totals, deg math, conflict rules
```

E2E (Playwright, headless Chromium against the production preview):
`/tmp/caterer-e2e/e2e.mjs` — dashboard figures, event conflict rejection in
the UI, deg planner, P&L, chat answers, role gating. Screenshots in
`verification/`.

## Design

Warm cream + deep maroon. English-only UI. One small light-grey Roman Urdu
footer line: "Har deg, waqt par." No emojis in the UI. Mobile-responsive.
