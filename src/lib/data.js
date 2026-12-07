// Caterer Command — data layer
// Demo business: Shahi Dastarkhwan Caterers (Multan)
// Verification targets (must reconcile):
//   quoted 3,462,500 = collected 2,255,000 + outstanding 1,207,500
//   cost 2,629,500 | profit 833,000
//   top outstanding: Baraat 12 Dec (900 guests) Rs 310,000
//   low margin: Mehndi 5 Dec 13.3%, Nikkah 12 Dec 14.5%
//   800-guest Baraat = 16 biryani degs (55 servings/deg + 5% buffer)

export const STORE_KEY = 'caterer-command-v1';

export const fmtPKR = (n) =>
  'Rs ' + Math.round(n).toLocaleString('en-US');

export const fmtDate = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const todayISO = () => {
  // Demo "today" is fixed to the season's working date so the dashboard
  // shows the real season state. Change to new Date() in production use.
  return '2026-12-07';
};

// ---------------------------------------------------------------- seed data
export function buildSeed() {
  return {
    settings: {
      shopName: 'Shahi Dastarkhwan Caterers',
      phone: '0300-1234567',
      whatsapp: '923001234567',
      address: 'Bosan Road, Multan',
      bufferPct: 5,
      groqApiKey: '',
      dayRates: { cook: 2500, waiter: 1500, helper: 1200 },
      lowMarginPct: 20,
      overdueDays: 15,
    },
    menus: [
      { id: 'm-royal', name: 'Royal', pricePerHead: 850, dishes: ['d-biryani', 'd-qorma', 'd-bbq', 'd-raita', 'd-kheer'], note: 'Biryani + qorma + BBQ + raita/salad + dessert' },
      { id: 'm-standard', name: 'Standard', pricePerHead: 600, dishes: ['d-biryani', 'd-qorma'], note: 'Biryani + qorma' },
      { id: 'm-economy', name: 'Economy', pricePerHead: 450, dishes: ['d-daal', 'd-sabzi', 'd-roti'], note: 'Daal + sabzi + roti' },
    ],
    dishes: [
      { id: 'd-biryani', name: 'Chicken Biryani', servingsPerDeg: 55, recipe: [{ item: 'Rice', qty: 25, unit: 'kg', unitCost: 320 }, { item: 'Chicken', qty: 18, unit: 'kg', unitCost: 650 }, { item: 'Cooking Oil', qty: 4, unit: 'L', unitCost: 600 }, { item: 'Spices', qty: 1.5, unit: 'kg', unitCost: 1667 }] },
      { id: 'd-qorma', name: 'Chicken Qorma', servingsPerDeg: 50, recipe: [{ item: 'Chicken', qty: 15, unit: 'kg', unitCost: 650 }, { item: 'Cooking Oil', qty: 3, unit: 'L', unitCost: 600 }, { item: 'Spices', qty: 2, unit: 'kg', unitCost: 1000 }, { item: 'Onion', qty: 5, unit: 'kg', unitCost: 120 }] },
      { id: 'd-bbq', name: 'Chicken BBQ / Tikka', servingsPerDeg: 60, recipe: [{ item: 'Chicken', qty: 20, unit: 'kg', unitCost: 650 }, { item: 'Spices', qty: 2, unit: 'kg', unitCost: 1000 }, { item: 'Coal', qty: 10, unit: 'kg', unitCost: 150 }] },
      { id: 'd-raita', name: 'Raita & Salad', servingsPerDeg: 100, recipe: [{ item: 'Yogurt', qty: 10, unit: 'kg', unitCost: 300 }, { item: 'Vegetables', qty: 8, unit: 'kg', unitCost: 150 }] },
      { id: 'd-kheer', name: 'Kheer (Dessert)', servingsPerDeg: 80, recipe: [{ item: 'Milk', qty: 20, unit: 'L', unitCost: 200 }, { item: 'Rice', qty: 3, unit: 'kg', unitCost: 320 }, { item: 'Sugar', qty: 4, unit: 'kg', unitCost: 180 }] },
      { id: 'd-daal', name: 'Daal', servingsPerDeg: 60, recipe: [{ item: 'Daal', qty: 12, unit: 'kg', unitCost: 280 }, { item: 'Cooking Oil', qty: 2, unit: 'L', unitCost: 600 }, { item: 'Spices', qty: 1, unit: 'kg', unitCost: 1000 }] },
      { id: 'd-sabzi', name: 'Sabzi', servingsPerDeg: 60, recipe: [{ item: 'Vegetables', qty: 20, unit: 'kg', unitCost: 150 }, { item: 'Cooking Oil', qty: 2, unit: 'L', unitCost: 600 }, { item: 'Spices', qty: 1, unit: 'kg', unitCost: 1000 }] },
      { id: 'd-roti', name: 'Roti', servingsPerDeg: 100, recipe: [{ item: 'Flour', qty: 10, unit: 'kg', unitCost: 140 }] },
    ],
    clients: [
      { id: 'cl1', name: 'Ahmed Raza', phone: '0301-2345678', cnic: '35202-1234567-1', cnicVerified: true },
      { id: 'cl2', name: 'Bilal Hussain', phone: '0302-3456789', cnic: '35202-2345678-2', cnicVerified: true },
      { id: 'cl3', name: 'Chaudhry Naveed', phone: '0303-4567890', cnic: '35202-3456789-3', cnicVerified: true },
      { id: 'cl4', name: 'Dr. Imran Sheikh', phone: '0304-5678901', cnic: '35202-4567890-4', cnicVerified: true },
      { id: 'cl5', name: 'Malik Asif', phone: '0305-6789012', cnic: '35202-5678901-5', cnicVerified: true },
      { id: 'cl6', name: 'Rana Tariq', phone: '0306-7890123', cnic: '35202-6789012-6', cnicVerified: false },
      { id: 'cl7', name: 'Haji Allah Ditta', phone: '0307-8901234', cnic: '35202-7890123-7', cnicVerified: true },
      { id: 'cl8', name: 'Usman Ghani', phone: '0308-9012345', cnic: '35202-8901234-8', cnicVerified: true },
    ],
    staff: [
      { id: 'st1', name: 'Abdul Sattar', role: 'cook', title: 'Head Cook', rate: 2500 },
      { id: 'st2', name: 'Muhammad Ashfaq', role: 'cook', title: 'Cook', rate: 2500 },
      { id: 'st3', name: 'Ghulam Abbas', role: 'cook', title: 'Cook', rate: 2500 },
      { id: 'st4', name: 'Rana Saleem', role: 'cook', title: 'Cook', rate: 2500 },
      { id: 'st5', name: 'Naveed Ahmed', role: 'waiter', title: 'Waiter', rate: 1500 },
      { id: 'st6', name: 'Usman Ali', role: 'waiter', title: 'Waiter', rate: 1500 },
      { id: 'st7', name: 'Bilal Akhtar', role: 'waiter', title: 'Waiter', rate: 1500 },
      { id: 'st8', name: 'Shahid Mehmood', role: 'waiter', title: 'Waiter', rate: 1500 },
      { id: 'st9', name: 'Imran Yousuf', role: 'waiter', title: 'Waiter', rate: 1500 },
      { id: 'st10', name: 'Faisal Raza', role: 'waiter', title: 'Waiter', rate: 1500 },
      { id: 'st11', name: 'Adnan Khan', role: 'waiter', title: 'Waiter', rate: 1500 },
      { id: 'st12', name: 'Tariq Aziz', role: 'waiter', title: 'Waiter', rate: 1500 },
    ],
    teams: [
      { id: 'tm-a', name: 'Team A', staffIds: ['st1', 'st5', 'st6'] },
      { id: 'tm-b', name: 'Team B', staffIds: ['st2', 'st7', 'st8'] },
      { id: 'tm-c', name: 'Team C', staffIds: ['st3', 'st9', 'st10'] },
      { id: 'tm-d', name: 'Team D', staffIds: ['st4', 'st11', 'st12'] },
    ],
    vehicles: [
      { id: 'v1', name: 'Mazda Truck', reg: 'MUX-18-4421', capacityDegs: 30, driver: 'Imran Khan', status: 'At kitchen' },
      { id: 'v2', name: 'Suzuki Pickup', reg: 'MUX-21-7734', capacityDegs: 12, driver: 'Rashid Mahmood', status: 'At kitchen' },
      { id: 'v3', name: 'Rickshaw', reg: 'MUX-19-2056', capacityDegs: 4, driver: 'Nadeem Akhtar', status: 'At kitchen' },
    ],
    events: [
      { id: 'ev1', title: 'Baraat', clientId: 'cl1', date: '2026-12-05', venue: 'Royal Palm Marquee', guests: 800, menuId: 'm-royal', status: 'Served', teamIds: ['tm-a', 'tm-d'], vehicleId: 'v1', dispatchTime: '17:30', cost: { ingredients: 375000, staff: 60000, transport: 40000, crockery: 25000 }, degAdjust: {} },
      { id: 'ev2', title: 'Walima', clientId: 'cl2', date: '2026-12-05', venue: 'Al-Madina Marquee', guests: 600, menuId: 'm-royal', status: 'Served', teamIds: ['tm-b'], vehicleId: 'v2', dispatchTime: '18:00', cost: { ingredients: 275000, staff: 45000, transport: 30000, crockery: 20000 }, degAdjust: {} },
      { id: 'ev3', title: 'Mehndi (Home)', clientId: 'cl3', date: '2026-12-05', venue: 'Client Home — Gulgasht Colony', guests: 300, menuId: 'm-standard', status: 'Served', teamIds: ['tm-c'], vehicleId: 'v3', dispatchTime: '18:30', cost: { ingredients: 115000, staff: 22500, transport: 10000, crockery: 8500 }, degAdjust: {} },
      { id: 'ev4', title: 'Nikkah', clientId: 'cl4', date: '2026-12-06', venue: 'Royal Palm Marquee', guests: 510, menuId: 'm-standard', status: 'Settled', teamIds: ['tm-d'], vehicleId: 'v2', dispatchTime: '17:00', cost: { ingredients: 175000, staff: 35000, transport: 15000, crockery: 10000 }, degAdjust: {} },
      { id: 'ev5', title: 'Baraat', clientId: 'cl5', date: '2026-12-12', venue: 'Grand Marquee', guests: 900, menuId: 'm-royal', status: 'Booked', teamIds: ['tm-a', 'tm-b'], vehicleId: 'v1', dispatchTime: '17:30', cost: { ingredients: 430000, staff: 75000, transport: 45000, crockery: 30000 }, degAdjust: {} },
      { id: 'ev6', title: 'Nikkah', clientId: 'cl6', date: '2026-12-12', venue: 'Al-Madina Marquee', guests: 400, menuId: 'm-standard', status: 'Booked', teamIds: ['tm-c'], vehicleId: 'v2', dispatchTime: '18:00', cost: { ingredients: 152000, staff: 30000, transport: 13200, crockery: 10000 }, degAdjust: {} },
      { id: 'ev7', title: 'Walima', clientId: 'cl7', date: '2026-12-13', venue: 'Royal Palm Marquee', guests: 750, menuId: 'm-royal', status: 'Booked', teamIds: ['tm-a', 'tm-c'], vehicleId: 'v1', dispatchTime: '17:30', cost: { ingredients: 350000, staff: 60000, transport: 35000, crockery: 25000 }, degAdjust: {} },
      { id: 'ev8', title: 'Mehndi (Home)', clientId: 'cl8', date: '2026-12-13', venue: 'Client Home — Bosan Road', guests: 320, menuId: 'm-economy', status: 'Booked', teamIds: ['tm-b'], vehicleId: 'v2', dispatchTime: '18:00', cost: { ingredients: 84000, staff: 15000, transport: 8000, crockery: 6300 }, degAdjust: {} },
    ],
    payments: [
      { id: 'p1', eventId: 'ev1', date: '2026-11-20', amount: 300000, method: 'Cash', note: 'Advance on booking' },
      { id: 'p2', eventId: 'ev1', date: '2026-12-03', amount: 160000, method: 'Bank', note: 'Second instalment' },
      { id: 'p3', eventId: 'ev2', date: '2026-11-22', amount: 200000, method: 'Cash', note: 'Advance on booking' },
      { id: 'p4', eventId: 'ev2', date: '2026-12-04', amount: 130000, method: 'Bank', note: 'Second instalment' },
      { id: 'p5', eventId: 'ev3', date: '2026-11-25', amount: 70000, method: 'Cash', note: 'Advance on booking' },
      { id: 'p6', eventId: 'ev3', date: '2026-12-04', amount: 40000, method: 'JazzCash', note: 'Second instalment' },
      { id: 'p7', eventId: 'ev4', date: '2026-11-18', amount: 150000, method: 'Cash', note: 'Advance on booking' },
      { id: 'p8', eventId: 'ev4', date: '2026-12-05', amount: 156000, method: 'Bank', note: 'Final settlement' },
      { id: 'p9', eventId: 'ev5', date: '2026-11-28', amount: 300000, method: 'Cash', note: 'Advance on booking' },
      { id: 'p10', eventId: 'ev5', date: '2026-12-06', amount: 155000, method: 'Bank', note: 'Second instalment' },
      { id: 'p11', eventId: 'ev6', date: '2026-11-30', amount: 80000, method: 'Cash', note: 'Advance on booking' },
      { id: 'p12', eventId: 'ev6', date: '2026-12-06', amount: 50000, method: 'JazzCash', note: 'Second instalment' },
      { id: 'p13', eventId: 'ev7', date: '2026-12-01', amount: 250000, method: 'Cash', note: 'Advance on booking' },
      { id: 'p14', eventId: 'ev7', date: '2026-12-06', amount: 140000, method: 'Bank', note: 'Second instalment' },
      { id: 'p15', eventId: 'ev8', date: '2026-12-02', amount: 44000, method: 'Cash', note: 'Advance on booking' },
      { id: 'p16', eventId: 'ev8', date: '2026-12-07', amount: 30000, method: 'JazzCash', note: 'Second instalment' },
    ],
    stock: [
      { id: 's-rice', name: 'Rice', unit: 'kg', onHand: 850, threshold: 200, unitCost: 320 },
      { id: 's-chicken', name: 'Chicken', unit: 'kg', onHand: 320, threshold: 100, unitCost: 650 },
      { id: 's-beef', name: 'Beef', unit: 'kg', onHand: 150, threshold: 50, unitCost: 1100 },
      { id: 's-oil', name: 'Cooking Oil', unit: 'L', onHand: 120, threshold: 30, unitCost: 600 },
      { id: 's-ghee', name: 'Ghee', unit: 'kg', onHand: 60, threshold: 20, unitCost: 750 },
      { id: 's-spices', name: 'Spices', unit: 'kg', onHand: 45, threshold: 15, unitCost: 1200 },
      { id: 's-gas', name: 'Gas Cylinders', unit: 'pcs', onHand: 18, threshold: 6, unitCost: 4500 },
      { id: 's-plates', name: 'Disposable Plates', unit: 'pcs', onHand: 5000, threshold: 1000, unitCost: 6 },
      { id: 's-onion', name: 'Onion', unit: 'kg', onHand: 200, threshold: 50, unitCost: 120 },
      { id: 's-yogurt', name: 'Yogurt', unit: 'kg', onHand: 100, threshold: 20, unitCost: 300 },
    ],
    suppliers: [
      { id: 'sup1', name: 'Al-Madina Rice Traders', supply: 'Rice', phone: '0301-1112233' },
      { id: 'sup2', name: 'Multan Meat House', supply: 'Meat', phone: '0302-2223344' },
      { id: 'sup3', name: 'Kashmir Oil & Ghee', supply: 'Oil & spices', phone: '0303-3334455' },
    ],
    purchases: [
      { id: 'pu1', supplierId: 'sup1', date: '2026-12-01', item: 'Rice 500 kg', bill: 160000, paid: 75000 },
      { id: 'pu2', supplierId: 'sup2', date: '2026-12-02', item: 'Chicken + beef 320 kg', bill: 210000, paid: 90000 },
      { id: 'pu3', supplierId: 'sup3', date: '2026-12-03', item: 'Oil 100 L + spices 25 kg', bill: 95000, paid: 50000 },
    ],
    crockery: [
      { id: 'cr-deg', name: 'Deg (large cooking pot)', owned: 40, hired: 10, damaged: 2, hireCostPerEvent: 1500 },
      { id: 'cr-serving', name: 'Serving Dishes', owned: 60, hired: 0, damaged: 0, hireCostPerEvent: 200 },
      { id: 'cr-plates', name: 'Plates', owned: 800, hired: 0, damaged: 5, hireCostPerEvent: 0 },
      { id: 'cr-glasses', name: 'Glasses', owned: 800, hired: 0, damaged: 3, hireCostPerEvent: 0 },
      { id: 'cr-burner', name: 'Burners', owned: 12, hired: 4, damaged: 0, hireCostPerEvent: 800 },
    ],
    crockeryAlloc: [
      { id: 'ca1', eventId: 'ev1', itemId: 'cr-deg', qty: 22, status: 'Returned' },
      { id: 'ca2', eventId: 'ev1', itemId: 'cr-plates', qty: 800, status: 'Returned' },
      { id: 'ca3', eventId: 'ev2', itemId: 'cr-deg', qty: 16, status: 'Damaged', damageNote: '2 degs dented — Rs 3,000' },
      { id: 'ca4', eventId: 'ev3', itemId: 'cr-plates', qty: 300, status: 'Damaged', damageNote: '5 plates broken — Rs 1,250' },
      { id: 'ca5', eventId: 'ev5', itemId: 'cr-deg', qty: 24, status: 'Pending' },
      { id: 'ca6', eventId: 'ev5', itemId: 'cr-burner', qty: 8, status: 'Pending' },
    ],
    expenses: [
      { id: 'ex1', month: '2026-12', category: 'Gas', amount: 45000, note: 'Kitchen gas cylinders' },
      { id: 'ex2', month: '2026-12', category: 'Diesel', amount: 38000, note: 'Mazda + pickup diesel' },
      { id: 'ex3', month: '2026-12', category: 'Wages', amount: 210000, note: 'Cook + waiter wages (advance)' },
      { id: 'ex4', month: '2026-12', category: 'Crockery hire', amount: 25000, note: 'Hired degs + burners' },
      { id: 'ex5', month: '2026-12', category: 'Kitchen rent', amount: 60000, note: 'Monthly kitchen rent' },
      { id: 'ex6', month: '2026-12', category: 'Transport', amount: 30000, note: 'Rickshaw + misc transport' },
      { id: 'ex7', month: '2026-12', category: 'Misc', amount: 12000, note: 'Packing + cleaning' },
    ],
    attendance: [
      { id: 'at1', staffId: 'st1', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at2', staffId: 'st2', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at3', staffId: 'st3', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at4', staffId: 'st4', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at5', staffId: 'st5', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at6', staffId: 'st6', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at7', staffId: 'st7', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at8', staffId: 'st8', date: '2026-12-05', status: 'Absent', markedBy: 'owner', note: 'Sick leave' },
      { id: 'at9', staffId: 'st9', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at10', staffId: 'st10', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at11', staffId: 'st11', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at12', staffId: 'st12', date: '2026-12-05', status: 'Present', markedBy: 'self' },
      { id: 'at13', staffId: 'st1', date: '2026-12-06', status: 'Present', markedBy: 'self' },
      { id: 'at14', staffId: 'st2', date: '2026-12-06', status: 'Present', markedBy: 'self' },
      { id: 'at15', staffId: 'st5', date: '2026-12-06', status: 'Present', markedBy: 'self' },
    ],
    kitchen: [
      { id: 'k1', eventId: 'ev5', dishId: 'd-biryani', degsPlanned: 18, degsCooked: 0, cookId: 'st1', startTime: '08:00', status: 'Planned' },
      { id: 'k2', eventId: 'ev5', dishId: 'd-qorma', degsPlanned: 19, degsCooked: 0, cookId: 'st2', startTime: '09:00', status: 'Planned' },
      { id: 'k3', eventId: 'ev6', dishId: 'd-biryani', degsPlanned: 8, degsCooked: 0, cookId: 'st3', startTime: '10:00', status: 'Planned' },
    ],
    reminders: [
      { id: 'rm1', type: 'Advance due', eventId: 'ev5', text: 'Advance due: Baraat 12 Dec — Rs 310,000 balance. Please confirm payment.', done: false },
      { id: 'rm2', type: 'Dispatch tomorrow', eventId: 'ev5', text: 'Dispatch tomorrow 17:30 — Grand Marquee, 900 guests, 24 degs. Team A + B on duty.', done: false },
      { id: 'rm3', type: 'Balance due', eventId: 'ev1', text: 'Balance due: Baraat 5 Dec — Rs 220,000 outstanding. Friendly reminder sent.', done: true },
      { id: 'rm4', type: 'Staff call time', eventId: 'ev6', text: 'Staff call time: Nikkah 12 Dec — Team C reports 15:00 at kitchen.', done: false },
    ],
  };
}

// ---------------------------------------------------------------- persistence
export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* corrupted storage -> reseed */ }
  const seed = buildSeed();
  try { localStorage.setItem(STORE_KEY, JSON.stringify(seed)); } catch { /* ignore */ }
  return seed;
}

export function saveStore(store) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* ignore */ }
}

// ---------------------------------------------------------------- calculations
export const menuById = (s, id) => s.menus.find((m) => m.id === id);
export const dishById = (s, id) => s.dishes.find((d) => d.id === id);
export const clientById = (s, id) => s.clients.find((c) => c.id === id);
export const eventById = (s, id) => s.events.find((e) => e.id === id);
export const vehicleById = (s, id) => s.vehicles.find((v) => v.id === id);
export const teamById = (s, id) => s.teams.find((t) => t.id === id);
export const staffById = (s, id) => s.staff.find((x) => x.id === id);

export const eventQuoted = (s, ev) => ev.guests * (menuById(s, ev.menuId)?.pricePerHead || 0);
export const eventCollected = (s, ev) =>
  s.payments.filter((p) => p.eventId === ev.id).reduce((a, p) => a + p.amount, 0);
export const eventOutstanding = (s, ev) => eventQuoted(s, ev) - eventCollected(s, ev);
export const eventCost = (ev) =>
  ev.cost.ingredients + ev.cost.staff + ev.cost.transport + ev.cost.crockery;
export const eventProfit = (s, ev) => eventQuoted(s, ev) - eventCost(ev);
export const eventMargin = (s, ev) => {
  const q = eventQuoted(s, ev);
  return q ? (eventProfit(s, ev) / q) * 100 : 0;
};
export const costPerHead = (s, ev) => (ev.guests ? eventCost(ev) / ev.guests : 0);

export function seasonTotals(s) {
  let quoted = 0, collected = 0, cost = 0, guests = 0;
  for (const ev of s.events) {
    quoted += eventQuoted(s, ev);
    collected += eventCollected(s, ev);
    cost += eventCost(ev);
    guests += ev.guests;
  }
  const outstanding = quoted - collected;
  const profit = quoted - cost;
  const lowMargin = s.events.filter((ev) => eventMargin(s, ev) < s.settings.lowMarginPct);
  const topOutstanding = [...s.events]
    .map((ev) => ({ ev, out: eventOutstanding(s, ev) }))
    .sort((a, b) => b.out - a.out)[0];
  const cashToday = s.payments
    .filter((p) => p.date === todayISO())
    .reduce((a, p) => a + p.amount, 0);
  const todaysEvents = s.events.filter((ev) => ev.date === todayISO());
  const degsThisWeek = s.events.reduce((a, ev) => a + dishPlan(s, ev).reduce((x, d) => x + d.degs, 0), 0);
  return { quoted, collected, outstanding, cost, profit, guests, lowMargin, topOutstanding, cashToday, todaysEvents, degsThisWeek };
}

// Deg math: degs = ceil(guests / servingsPerDeg * (1 + buffer%))
// 800 guests, biryani 55/deg, 5% buffer -> ceil(15.27) = 16
export const degsNeeded = (guests, servingsPerDeg, bufferPct) =>
  // -1e-9 guards the exact-boundary float case (e.g. 800/60*1.05 = 14.000000000000002
  // must stay 14 degs, not ceil to 15).
  Math.ceil((guests / servingsPerDeg) * (1 + bufferPct / 100) - 1e-9);

export function dishPlan(s, ev) {
  const menu = menuById(s, ev.menuId);
  if (!menu) return [];
  return menu.dishes.map((dishId) => {
    const dish = dishById(s, dishId);
    const base = degsNeeded(ev.guests, dish.servingsPerDeg, s.settings.bufferPct);
    const adjust = ev.degAdjust?.[dishId];
    const degs = adjust ? adjust.degs : base;
    const recipeCost = dish.recipe.reduce((a, r) => a + r.qty * r.unitCost, 0);
    return { dish, baseDegs: base, degs, recipeCost, totalCost: degs * recipeCost, reason: adjust?.reason || '' };
  });
}

export function shoppingList(s, date) {
  // Aggregate recipe quantities for all events on a date
  const agg = {};
  for (const ev of s.events.filter((e) => e.date === date)) {
    for (const line of dishPlan(s, ev)) {
      for (const r of line.dish.recipe) {
        const key = r.item + '|' + r.unit;
        agg[key] = agg[key] || { item: r.item, unit: r.unit, qty: 0, cost: 0 };
        agg[key].qty += r.qty * line.degs;
        agg[key].cost += r.qty * line.degs * r.unitCost;
      }
    }
  }
  return Object.values(agg).sort((a, b) => b.cost - a.cost);
}

// Same-day conflict check: one team = one venue, one vehicle = one delivery.
// Returns [{type:'team'|'vehicle', event, detail}] — empty = no conflict.
export function checkConflicts(s, cand) {
  const out = [];
  for (const ev of s.events) {
    if (ev.id === cand.id) continue;
    if (ev.date !== cand.date) continue;
    if (ev.status === 'Cancelled') continue;
    const sharedTeams = (ev.teamIds || []).filter((t) => (cand.teamIds || []).includes(t));
    for (const t of sharedTeams) {
      out.push({ type: 'team', event: ev, detail: `${teamById(s, t)?.name || t} is already assigned to "${ev.title}" at ${ev.venue} on ${fmtDate(ev.date)}` });
    }
    if (cand.vehicleId && ev.vehicleId === cand.vehicleId) {
      out.push({ type: 'vehicle', event: ev, detail: `${vehicleById(s, cand.vehicleId)?.name || cand.vehicleId} is already booked for "${ev.title}" at ${ev.venue} on ${fmtDate(ev.date)}` });
    }
  }
  return out;
}

export function clientTotals(s, clientId) {
  const evs = s.events.filter((e) => e.clientId === clientId);
  let quoted = 0, collected = 0;
  for (const ev of evs) { quoted += eventQuoted(s, ev); collected += eventCollected(s, ev); }
  return { events: evs, quoted, collected, outstanding: quoted - collected };
}

export function isOverdue(s, ev) {
  if (eventOutstanding(s, ev) <= 0) return false;
  const due = new Date(ev.date + 'T00:00:00');
  due.setDate(due.getDate() + s.settings.overdueDays);
  return new Date(todayISO() + 'T00:00:00') > due;
}

export function ageingBucket(s, ev) {
  const days = Math.floor((new Date(todayISO() + 'T00:00:00') - new Date(ev.date + 'T00:00:00')) / 86400000);
  if (days <= 30) return '0–30 days';
  if (days <= 60) return '31–60 days';
  return '60+ days';
}

export function supplierOutstanding(s, supplierId) {
  const bills = s.purchases.filter((p) => p.supplierId === supplierId);
  return {
    billed: bills.reduce((a, p) => a + p.bill, 0),
    paid: bills.reduce((a, p) => a + p.paid, 0),
    outstanding: bills.reduce((a, p) => a + (p.bill - p.paid), 0),
  };
}

export const uid = (prefix) => prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
