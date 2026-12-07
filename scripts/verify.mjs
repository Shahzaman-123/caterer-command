// Verification script for Caterer Command data layer.
// Run: node scripts/verify.mjs
import {
  buildSeed, seasonTotals, eventQuoted, eventCollected, eventOutstanding,
  eventCost, eventProfit, eventMargin, degsNeeded, dishPlan, shoppingList,
  checkConflicts, clientTotals, supplierOutstanding,
} from '../src/lib/data.js';

const s = buildSeed();
let fail = 0;
const check = (name, got, want) => {
  const ok = got === want;
  if (!ok) fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: got ${got}, want ${want}`);
};

const t = seasonTotals(s);
check('total quoted', t.quoted, 3462500);
check('total collected', t.collected, 2255000);
check('total outstanding', t.outstanding, 1207500);
check('quoted = collected + outstanding', t.collected + t.outstanding, t.quoted);
check('total cost', t.cost, 2629500);
check('profit', t.profit, 833000);
check('profit = quoted - cost', t.quoted - t.cost, t.profit);
check('top outstanding is Baraat 12 Dec', t.topOutstanding.ev.title + ' ' + t.topOutstanding.ev.date, 'Baraat 2026-12-12');
check('top outstanding amount', t.topOutstanding.out, 310000);
check('cash collected today (7 Dec)', t.cashToday, 30000);

// Margins
const mehndi = s.events.find((e) => e.id === 'ev3');
const nikkah = s.events.find((e) => e.id === 'ev6');
check('Mehndi 5 Dec margin %', Number(eventMargin(s, mehndi).toFixed(1)), 13.3);
check('Nikkah 12 Dec margin %', Number(eventMargin(s, nikkah).toFixed(1)), 14.5);
check('low-margin flags count', t.lowMargin.length, 2);

// Deg math
check('800 guests biryani degs (55/deg + 5%)', degsNeeded(800, 55, 5), 16);
check('900 guests biryani degs', degsNeeded(900, 55, 5), 18);
const ev1plan = dishPlan(s, s.events[0]);
check('ev1 biryani degs in plan', ev1plan.find((d) => d.dish.id === 'd-biryani').degs, 16);
check('ev1 total planned degs', ev1plan.reduce((a, d) => a + d.degs, 0), 16 + 17 + 14 + 9 + 11);

// Per-event quoted = guests x menu price
for (const ev of s.events) {
  check(`quoted ${ev.id} (${ev.title} ${ev.date})`, eventQuoted(s, ev), ev.guests * (s.menus.find((m) => m.id === ev.menuId).pricePerHead));
}

// Cost breakdown sums
const ing = s.events.reduce((a, e) => a + e.cost.ingredients, 0);
const stf = s.events.reduce((a, e) => a + e.cost.staff, 0);
const trn = s.events.reduce((a, e) => a + e.cost.transport, 0);
const crk = s.events.reduce((a, e) => a + e.cost.crockery, 0);
check('ingredients total', ing, 1956000);
check('staff total', stf, 342500);
check('transport total', trn, 196200);
check('crockery total', crk, 134800);
check('breakdown sums to cost', ing + stf + trn + crk, 2629500);

// Payments reconcile per event
for (const ev of s.events) {
  check(`collected ${ev.id}`, eventCollected(s, ev), ev.id === 'ev1' ? 460000 : ev.id === 'ev2' ? 330000 : ev.id === 'ev3' ? 110000 : ev.id === 'ev4' ? 306000 : ev.id === 'ev5' ? 455000 : ev.id === 'ev6' ? 130000 : ev.id === 'ev7' ? 390000 : 74000);
}

// Conflict check
const clashTeam = checkConflicts(s, { date: '2026-12-05', teamIds: ['tm-a'], vehicleId: 'v3' });
console.log(`${clashTeam.length > 0 ? 'PASS' : 'FAIL'}  same-team clash on 5 Dec rejected: ${clashTeam.map((c) => c.detail).join(' | ') || 'NONE'}`);
if (clashTeam.length === 0) fail++;
const clashVeh = checkConflicts(s, { date: '2026-12-12', teamIds: ['tm-d'], vehicleId: 'v1' });
console.log(`${clashVeh.length > 0 ? 'PASS' : 'FAIL'}  same-vehicle clash on 12 Dec rejected: ${clashVeh.map((c) => c.detail).join(' | ') || 'NONE'}`);
if (clashVeh.length === 0) fail++;
const okFree = checkConflicts(s, { date: '2026-12-14', teamIds: ['tm-a'], vehicleId: 'v1' });
check('free date has no conflicts', okFree.length, 0);
const okEdit = checkConflicts(s, { id: 'ev1', date: '2026-12-05', teamIds: ['tm-a', 'tm-d'], vehicleId: 'v1' });
check('editing own event does not self-conflict', okEdit.length, 0);

// Shopping list 5 Dec (3 venues)
const list5 = shoppingList(s, '2026-12-05');
const rice5 = list5.find((x) => x.item === 'Rice');
console.log(`INFO  shopping 5 Dec: ${list5.length} items, rice ${rice5?.qty}kg, total ${list5.reduce((a, x) => a + x.cost, 0)}`);

// Client totals
const c1 = clientTotals(s, 'cl1');
check('client cl1 outstanding', c1.outstanding, 220000);

// Suppliers
const sup = supplierOutstanding(s, 'sup2');
check('supplier sup2 outstanding', sup.outstanding, 120000);

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECK(S) FAILED`);
process.exit(fail === 0 ? 0 : 1);
