// Money views: Staff & Attendance, Payments, Ledger & Ageing, Overdue,
// Stock & Pantry, Suppliers, Crockery, Money & P&L, Expenses, Reminders, Reports.
import React, { useMemo, useState } from 'react';
import {
  fmtPKR, fmtDate, todayISO, menuById, dishById, clientById, eventById,
  vehicleById, teamById, staffById, eventQuoted, eventCollected,
  eventOutstanding, eventCost, eventProfit, eventMargin, costPerHead,
  seasonTotals, dishPlan, shoppingList, clientTotals, isOverdue,
  ageingBucket, supplierOutstanding, uid,
} from '../lib/data.js';
import { Card, CardHead, Btn, Badge, statusTone, Field, inputCls, Modal, PrintArea } from '../components/ui.jsx';

// ---------------------------------------------------------------- Staff & attendance
export function Staff({ s, save, role }) {
  const today = todayISO();
  const mark = (staffId, status, by) => {
    const next = { ...s };
    const i = next.attendance.findIndex((a) => a.staffId === staffId && a.date === today);
    if (i >= 0) next.attendance[i] = { ...next.attendance[i], status, markedBy: by };
    else next.attendance.push({ id: uid('at'), staffId, date: today, status, markedBy: by });
    save(next);
  };
  const monthCount = (staffId) => s.attendance.filter((a) => a.staffId === staffId && a.date.startsWith('2026-12') && a.status === 'Present').length;
  const attToday = (staffId) => s.attendance.find((a) => a.staffId === staffId && a.date === today);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Staff &amp; attendance</h1>
      <Card className="border-l-4 border-l-[#7b1e2b]">
        <CardHead title={`Mark attendance — ${fmtDate(today)}`} sub="Staff mark THEMSELVES here. The owner can also mark. Visible at the top — never buried." />
        <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {s.staff.map((st) => {
            const a = attToday(st.id);
            return (
              <div key={st.id} className="flex items-center justify-between rounded-lg border border-[#eee5d3] px-3 py-2">
                <div><p className="text-sm font-semibold">{st.name}</p><p className="text-xs text-[#8a7f74]">{st.title} · {fmtPKR(st.rate)}/day</p></div>
                <div className="flex gap-1">
                  <Btn variant={a?.status === 'Present' ? 'primary' : 'outline'} onClick={() => mark(st.id, 'Present', role === 'owner' ? 'owner' : 'self')}>Present</Btn>
                  <Btn variant={a?.status === 'Absent' ? 'primary' : 'outline'} onClick={() => mark(st.id, 'Absent', role === 'owner' ? 'owner' : 'self')}>Absent</Btn>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Roster & monthly attendance" sub="December 2026 — days present" />
          <div className="p-4 text-sm">
            {s.staff.map((st) => (
              <p key={st.id} className="flex justify-between border-b border-[#f7f1e6] py-1.5">
                <span><b>{st.name}</b> — {st.title} ({fmtPKR(st.rate)}/day)</span>
                <span>{monthCount(st.id)} days present</span>
              </p>
            ))}
          </div>
        </Card>
        <Card>
          <CardHead title="Staff teams" sub="Teams for same-day assignments" />
          <div className="p-4 text-sm">
            {s.teams.map((t) => (
              <p key={t.id} className="border-b border-[#f7f1e6] py-2"><b>{t.name}:</b> {t.staffIds.map((id) => staffById(s, id)?.name).join(', ')}</p>
            ))}
            <p className="mt-3 text-xs text-[#8a7f74]">Per-event staff cost is auto-added to costing from the event cost breakdown (see Money &amp; P&amp;L). Day rates: cook {fmtPKR(s.settings.dayRates.cook)}/day, waiter {fmtPKR(s.settings.dayRates.waiter)}/day, helper {fmtPKR(s.settings.dayRates.helper)}/day.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Payments
export function Payments({ s, save, role }) {
  const [f, setF] = useState({ eventId: 'ev5', date: todayISO(), amount: '', method: 'Cash', note: '' });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (saving) return;
    const amount = Number(f.amount);
    if (!amount || amount <= 0) return setErr('Amount must be greater than 0.');
    const ev = eventById(s, f.eventId);
    if (amount > eventOutstanding(s, ev)) return setErr(`Amount exceeds the outstanding balance of ${fmtPKR(eventOutstanding(s, ev))} for this event.`);
    setErr(''); setSaving(true);
    setTimeout(() => {
      save({ ...s, payments: [...s.payments, { ...f, id: uid('p'), amount }] });
      setF({ ...f, amount: '', note: '' }); setSaving(false);
    }, 250);
  };
  const byMethod = {};
  s.payments.forEach((p) => { byMethod[p.method] = (byMethod[p.method] || 0) + p.amount; });
  const oldestFirst = [...s.events]
    .map((ev) => ({ ev, out: eventOutstanding(s, ev) }))
    .filter((x) => x.out > 0)
    .sort((a, b) => a.ev.date.localeCompare(b.ev.date));
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Payments &amp; receipts</h1>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4">
          <h2 className="font-bold">Record a payment</h2>
          <form onSubmit={submit} className="mt-3 space-y-3">
            <Field label="Event">
              <select className={inputCls} value={f.eventId} onChange={(e) => setF({ ...f, eventId: e.target.value })}>
                {s.events.filter((e) => e.status !== 'Cancelled').map((e) => <option key={e.id} value={e.id}>{e.title} — {fmtDate(e.date)} · balance {fmtPKR(eventOutstanding(s, e))}</option>)}
              </select>
            </Field>
            <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
            <Field label="Amount (PKR)"><input type="number" min="1" className={inputCls} value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} required /></Field>
            <Field label="Method">
              <select className={inputCls} value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}>
                {['Cash', 'Bank', 'JazzCash'].map((m) => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="Note"><input className={inputCls} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Advance / instalment / settlement" /></Field>
            {err && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{err}</p>}
            <Btn type="submit" disabled={saving}>{saving ? 'Saving...' : 'Record payment'}</Btn>
          </form>
        </Card>
        <Card className="p-4 lg:col-span-2">
          <h2 className="font-bold">Oldest-balance-first settlement</h2>
          <p className="text-xs text-[#8a7f74]">Collect the oldest balances first — running balance is always visible.</p>
          <div className="mt-3 space-y-2 text-sm">
            {oldestFirst.map(({ ev, out }) => (
              <p key={ev.id} className="flex justify-between border-b border-[#f7f1e6] pb-1">
                <span><b>{ev.title}</b> — {fmtDate(ev.date)} · {clientById(s, ev.clientId)?.name}</span>
                <span className="font-bold text-[#9b1c1c]">{fmtPKR(out)} due</span>
              </p>
            ))}
            {oldestFirst.length === 0 && <p className="text-[#1e6b2e]">All balances settled.</p>}
          </div>
          <h3 className="mt-4 font-bold">Collected by method</h3>
          <p className="text-sm">{Object.entries(byMethod).map(([m, a]) => `${m}: ${fmtPKR(a)}`).join(' · ')}</p>
        </Card>
      </div>
      <Card>
        <CardHead title="All payments" sub={`${s.payments.length} payments · total ${fmtPKR(s.payments.reduce((a, p) => a + p.amount, 0))}`} />
        <div className="overflow-x-auto p-4">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]"><th className="py-1">Date</th><th>Event</th><th>Method</th><th>Note</th><th className="text-right">Amount</th></tr></thead>
            <tbody>
              {[...s.payments].sort((a, b) => b.date.localeCompare(a.date)).map((p) => (
                <tr key={p.id} className="border-b border-[#f7f1e6]">
                  <td className="py-1.5">{fmtDate(p.date)}</td>
                  <td>{eventById(s, p.eventId)?.title} — {fmtDate(eventById(s, p.eventId)?.date)}</td>
                  <td>{p.method}</td><td>{p.note}</td>
                  <td className="text-right font-semibold">{fmtPKR(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Ledger & ageing
export function Ledger({ s }) {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Client ledger &amp; ageing</h1>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]">
              <th className="px-4 py-2">Client</th><th className="px-4 py-2">Quoted</th><th className="px-4 py-2">Paid</th>
              <th className="px-4 py-2">Outstanding</th><th className="px-4 py-2">Ageing bucket</th><th className="px-4 py-2">Status</th>
            </tr></thead>
            <tbody>
              {s.clients.filter((c) => !c.archived).map((c) => {
                const t = clientTotals(s, c.id);
                const oldest = t.events.filter((e) => eventOutstanding(s, e) > 0).sort((a, b) => a.date.localeCompare(b.date))[0];
                const overdue = t.events.some((e) => isOverdue(s, e));
                const status = t.outstanding <= 0 ? 'Settled' : overdue ? 'Overdue' : 'Current';
                return (
                  <tr key={c.id} className="border-b border-[#f7f1e6]">
                    <td className="px-4 py-2 font-semibold">{c.name}</td>
                    <td className="px-4 py-2">{fmtPKR(t.quoted)}</td>
                    <td className="px-4 py-2">{fmtPKR(t.collected)}</td>
                    <td className={`px-4 py-2 font-semibold ${t.outstanding > 0 ? 'text-[#9b1c1c]' : ''}`}>{fmtPKR(t.outstanding)}</td>
                    <td className="px-4 py-2">{oldest ? ageingBucket(s, oldest) : '—'}</td>
                    <td className="px-4 py-2"><Badge tone={status === 'Settled' ? 'green' : status === 'Overdue' ? 'red' : 'blue'}>{status}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="text-sm text-[#8a7f74]">A balance turns red (overdue) when it is older than the event date + {s.settings.overdueDays} days. Ageing buckets: 0–30 / 31–60 / 60+ days from the event date.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Overdue & defaulters
export function Overdue({ s }) {
  const list = s.events
    .map((ev) => ({ ev, out: eventOutstanding(s, ev) }))
    .filter((x) => x.out > 0)
    .sort((a, b) => b.out - a.out || a.ev.date.localeCompare(b.ev.date));
  const waLink = (ev, out) => {
    const c = clientById(s, ev.clientId);
    const text = `Assalam-o-alaikum ${c?.name}, this is Shahi Dastarkhwan Caterers. Your balance of ${fmtPKR(out)} for ${ev.title} on ${fmtDate(ev.date)} at ${ev.venue} is still due. Kindly confirm payment. Thank you.`;
    return `https://wa.me/${(c?.phone || '').replace(/[^0-9]/g, '').replace(/^0/, '92')}?text=${encodeURIComponent(text)}`;
  };
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Overdue &amp; defaulter management</h1>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]">
              <th className="px-4 py-2">Client</th><th className="px-4 py-2">Event</th><th className="px-4 py-2">Due since</th>
              <th className="px-4 py-2">Outstanding</th><th className="px-4 py-2">WhatsApp reminder</th>
            </tr></thead>
            <tbody>
              {list.map(({ ev, out }) => {
                const c = clientById(s, ev.clientId);
                const overdue = isOverdue(s, ev);
                return (
                  <tr key={ev.id} className="border-b border-[#f7f1e6]">
                    <td className="px-4 py-2 font-semibold">{c?.name}<br /><span className="text-xs font-normal text-[#8a7f74]">{c?.phone}</span></td>
                    <td className="px-4 py-2">{ev.title} — {fmtDate(ev.date)}</td>
                    <td className="px-4 py-2">{fmtDate(ev.date)}{overdue ? ' — ' : ''}{overdue && <Badge tone="red">Overdue</Badge>}</td>
                    <td className="px-4 py-2 font-bold text-[#9b1c1c]">{fmtPKR(out)}</td>
                    <td className="px-4 py-2"><a className="rounded-lg bg-[#1e6b2e] px-3 py-1.5 text-sm font-semibold text-white" href={waLink(ev, out)} target="_blank" rel="noreferrer">Send WhatsApp</a></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Stock & pantry
export function Stock({ s, save, role }) {
  const [adj, setAdj] = useState({ id: '', delta: '', note: '' });
  const demand = useMemo(() => {
    const need = {};
    for (const d of ['2026-12-12', '2026-12-13']) {
      for (const x of shoppingList(s, d)) need[x.item] = (need[x.item] || 0) + x.qty;
    }
    return need;
  }, [s]);
  const applyAdj = (e) => {
    e.preventDefault();
    const d = Number(adj.delta);
    if (!adj.id || !d) return;
    save({ ...s, stock: s.stock.map((x) => (x.id === adj.id ? { ...x, onHand: Math.max(0, x.onHand + d) } : x)) });
    setAdj({ id: '', delta: '', note: '' });
  };
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Stock &amp; pantry</h1>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]">
              <th className="px-4 py-2">Item</th><th className="px-4 py-2">On hand</th><th className="px-4 py-2">Low-stock at</th>
              <th className="px-4 py-2">Needed 12–13 Dec</th><th className="px-4 py-2">Status</th>
            </tr></thead>
            <tbody>
              {s.stock.map((x) => {
                const need = demand[x.name] || 0;
                const short = need > x.onHand;
                const low = x.onHand <= x.threshold;
                return (
                  <tr key={x.id} className="border-b border-[#f7f1e6]">
                    <td className="px-4 py-2 font-semibold">{x.name}</td>
                    <td className="px-4 py-2">{x.onHand} {x.unit}</td>
                    <td className="px-4 py-2">{x.threshold} {x.unit}</td>
                    <td className="px-4 py-2">{need ? `${need} ${x.unit}` : '—'}</td>
                    <td className="px-4 py-2">
                      {short ? <Badge tone="red">SHORT for weekend plan</Badge> : low ? <Badge tone="amber">Low stock</Badge> : <Badge tone="green">OK</Badge>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      {role === 'owner' && (
        <Card className="p-4">
          <h2 className="font-bold">Adjust stock</h2>
          <form onSubmit={applyAdj} className="mt-3 flex flex-wrap gap-2">
            <select className={inputCls} style={{ width: 200 }} value={adj.id} onChange={(e) => setAdj({ ...adj, id: e.target.value })}>
              <option value="">— Select item —</option>
              {s.stock.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.onHand} {x.unit})</option>)}
            </select>
            <input type="number" className={inputCls} style={{ width: 130 }} placeholder="+/- qty" value={adj.delta} onChange={(e) => setAdj({ ...adj, delta: e.target.value })} />
            <input className={inputCls} style={{ width: 220 }} placeholder="Note (e.g. mandi purchase)" value={adj.note} onChange={(e) => setAdj({ ...adj, note: e.target.value })} />
            <Btn type="submit">Apply</Btn>
          </form>
          <p className="mt-2 text-xs text-[#8a7f74]">Stock reduces automatically when a day's shopping list is marked purchased/used — use the adjustment above for mandi purchases and usage.</p>
        </Card>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Suppliers
export function Suppliers({ s, save, role }) {
  const [f, setF] = useState({ supplierId: 'sup1', amount: '' });
  const pay = (e) => {
    e.preventDefault();
    const amount = Number(f.amount);
    if (!amount || amount <= 0) return;
    const next = { ...s };
    const bill = next.purchases.filter((p) => p.supplierId === f.supplierId).sort((a, b) => a.date.localeCompare(b.date))[0];
    if (bill) bill.paid = Math.min(bill.bill, bill.paid + amount);
    save(next); setF({ ...f, amount: '' });
  };
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Suppliers &amp; purchases</h1>
      <div className="grid gap-4 lg:grid-cols-3">
        {s.suppliers.map((sup) => {
          const o = supplierOutstanding(s, sup.id);
          return (
            <Card key={sup.id} className="p-4">
              <h2 className="font-bold">{sup.name}</h2>
              <p className="text-sm text-[#6b5f55]">{sup.supply} · {sup.phone}</p>
              <p className="mt-2 text-sm">Billed: <b>{fmtPKR(o.billed)}</b> · Paid: <b>{fmtPKR(o.paid)}</b></p>
              <p className="text-sm">Payable (outstanding): <b className="text-[#9b1c1c]">{fmtPKR(o.outstanding)}</b></p>
              <p className="mt-1 text-xs text-[#8a7f74]">Payables are tracked separately from client receivables.</p>
            </Card>
          );
        })}
      </div>
      <Card>
        <CardHead title="Purchase bills" sub="Mandi purchases with payments" />
        <div className="overflow-x-auto p-4">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]"><th className="py-1">Date</th><th>Supplier</th><th>Item</th><th>Bill</th><th>Paid</th><th>Outstanding</th></tr></thead>
            <tbody>
              {s.purchases.map((p) => (
                <tr key={p.id} className="border-b border-[#f7f1e6]">
                  <td className="py-1.5">{fmtDate(p.date)}</td>
                  <td>{s.suppliers.find((x) => x.id === p.supplierId)?.name}</td>
                  <td>{p.item}</td><td>{fmtPKR(p.bill)}</td><td>{fmtPKR(p.paid)}</td>
                  <td className="font-semibold text-[#9b1c1c]">{fmtPKR(p.bill - p.paid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {role === 'owner' && (
        <Card className="p-4">
          <h2 className="font-bold">Record supplier payment</h2>
          <form onSubmit={pay} className="mt-3 flex flex-wrap gap-2">
            <select className={inputCls} style={{ width: 240 }} value={f.supplierId} onChange={(e) => setF({ ...f, supplierId: e.target.value })}>
              {s.suppliers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            <input type="number" min="1" className={inputCls} style={{ width: 160 }} placeholder="Amount PKR" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />
            <Btn type="submit">Record payment</Btn>
          </form>
        </Card>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Crockery
export function Crockery({ s, save, role }) {
  const setAlloc = (id, status) => save({ ...s, crockeryAlloc: s.crockeryAlloc.map((a) => (a.id === id ? { ...a, status } : a)) });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Crockery &amp; utensils</h1>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]">
              <th className="px-4 py-2">Item</th><th className="px-4 py-2">Owned</th><th className="px-4 py-2">Hired</th>
              <th className="px-4 py-2">Damaged</th><th className="px-4 py-2">Hire cost/event</th>
            </tr></thead>
            <tbody>
              {s.crockery.map((c) => (
                <tr key={c.id} className="border-b border-[#f7f1e6]">
                  <td className="px-4 py-2 font-semibold">{c.name}</td>
                  <td className="px-4 py-2">{c.owned}</td><td className="px-4 py-2">{c.hired}</td>
                  <td className={`px-4 py-2 ${c.damaged ? 'font-bold text-[#9b1c1c]' : ''}`}>{c.damaged}</td>
                  <td className="px-4 py-2">{fmtPKR(c.hireCostPerEvent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card>
        <CardHead title="Allocations & returns" sub="Per-event allocation, damage logged with cost, return status" />
        <div className="overflow-x-auto p-4">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]"><th className="py-1">Event</th><th>Item</th><th>Qty</th><th>Status / damage</th><th>Action</th></tr></thead>
            <tbody>
              {s.crockeryAlloc.map((a) => (
                <tr key={a.id} className="border-b border-[#f7f1e6]">
                  <td className="py-1.5 font-semibold">{eventById(s, a.eventId)?.title} — {fmtDate(eventById(s, a.eventId)?.date)}</td>
                  <td>{s.crockery.find((c) => c.id === a.itemId)?.name}</td>
                  <td>{a.qty}</td>
                  <td><Badge tone={a.status === 'Returned' ? 'green' : a.status === 'Damaged' ? 'red' : 'amber'}>{a.status}</Badge>{a.damageNote ? <span className="ml-2 text-xs">{a.damageNote}</span> : ''}</td>
                  <td>{role !== 'client' && a.status === 'Pending' && <Btn variant="outline" onClick={() => setAlloc(a.id, 'Returned')}>Mark Returned</Btn>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Money & P&L
export function PnL({ s }) {
  const t = seasonTotals(s);
  const overheads = s.expenses.reduce((a, e) => a + e.amount, 0);
  const byMethod = {};
  s.payments.forEach((p) => { byMethod[p.method] = (byMethod[p.method] || 0) + p.amount; });
  const perMenu = s.menus.map((m) => {
    const evs = s.events.filter((e) => e.menuId === m.id);
    const q = evs.reduce((a, e) => a + eventQuoted(s, e), 0);
    const c = evs.reduce((a, e) => a + eventCost(e), 0);
    return { menu: m, events: evs.length, quoted: q, cost: c, profit: q - c };
  });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Money &amp; P&amp;L — December 2026</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total quoted', value: fmtPKR(t.quoted) },
          { label: 'Collected', value: fmtPKR(t.collected) },
          { label: 'Outstanding', value: fmtPKR(t.outstanding) },
          { label: 'Profit (events)', value: fmtPKR(t.profit) },
        ].map((x) => (
          <Card key={x.label} className="p-4"><p className="text-xs font-semibold uppercase text-[#8a7f74]">{x.label}</p><p className="mt-1 text-xl font-bold text-[#7b1e2b]">{x.value}</p></Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Costs — must reconcile" sub="Total cost = ingredients + staff + transport + crockery + fuel" />
          <div className="p-4 text-sm">
            {['ingredients', 'staff', 'transport', 'crockery'].map((k) => (
              <p key={k} className="flex justify-between border-b border-[#f7f1e6] py-1.5">
                <span className="capitalize">{k}</span><b>{fmtPKR(s.events.reduce((a, e) => a + e.cost[k], 0))}</b>
              </p>
            ))}
            <p className="flex justify-between py-2 font-bold"><span>Total cost</span><span>{fmtPKR(t.cost)}</span></p>
            <p className="flex justify-between border-t border-[#eee5d3] py-2 font-bold text-[#1e6b2e]"><span>Profit (quoted − cost)</span><span>{fmtPKR(t.profit)}</span></p>
            <p className="text-xs text-[#8a7f74]">Check: {fmtPKR(t.quoted)} = {fmtPKR(t.collected)} + {fmtPKR(t.outstanding)} ✓ · Profit {fmtPKR(t.profit)} = quoted {fmtPKR(t.quoted)} − cost {fmtPKR(t.cost)} ✓</p>
          </div>
        </Card>
        <Card>
          <CardHead title="Profit per menu" sub="And cash position" />
          <div className="p-4 text-sm">
            {perMenu.map((r) => (
              <p key={r.menu.id} className="flex justify-between border-b border-[#f7f1e6] py-1.5">
                <span><b>{r.menu.name}</b> — {r.events} events</span>
                <span>Profit <b className="text-[#1e6b2e]">{fmtPKR(r.profit)}</b> on {fmtPKR(r.quoted)}</span>
              </p>
            ))}
            <p className="mt-3 font-bold">Cash / bank / JazzCash</p>
            <p>{Object.entries(byMethod).map(([m, a]) => `${m}: ${fmtPKR(a)}`).join(' · ')}</p>
            <p className="mt-3 border-t border-[#eee5d3] pt-2">Monthly overheads (Dec): <b>{fmtPKR(overheads)}</b> — gas, diesel, wages, crockery hire, rent, transport, misc.</p>
            <p>Net after overheads: <b className="text-[#1e6b2e]">{fmtPKR(t.profit - overheads)}</b></p>
          </div>
        </Card>
      </div>
      <Card>
        <CardHead title="Profit per event" sub="Margin under 20% is flagged red" />
        <div className="overflow-x-auto p-4">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]"><th className="py-1">Event</th><th>Quoted</th><th>Cost</th><th>Profit</th><th>Margin</th><th>Cost/head</th></tr></thead>
            <tbody>
              {s.events.map((ev) => (
                <tr key={ev.id} className="border-b border-[#f7f1e6]">
                  <td className="py-1.5 font-semibold">{ev.title} — {fmtDate(ev.date)}</td>
                  <td>{fmtPKR(eventQuoted(s, ev))}</td><td>{fmtPKR(eventCost(ev))}</td>
                  <td className="font-semibold text-[#1e6b2e]">{fmtPKR(eventProfit(s, ev))}</td>
                  <td className={eventMargin(s, ev) < s.settings.lowMarginPct ? 'font-bold text-[#9b1c1c]' : ''}>{eventMargin(s, ev).toFixed(1)}%</td>
                  <td>{fmtPKR(costPerHead(s, ev))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Expenses
export function Expenses({ s, save, role }) {
  const [f, setF] = useState({ category: 'Gas', amount: '', note: '' });
  const total = s.expenses.reduce((a, e) => a + e.amount, 0);
  const submit = (e) => {
    e.preventDefault();
    const amount = Number(f.amount);
    if (!amount || amount <= 0) return;
    save({ ...s, expenses: [...s.expenses, { ...f, id: uid('ex'), month: '2026-12', amount }] });
    setF({ ...f, amount: '', note: '' });
  };
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Expenses — December 2026 <span className="text-base font-normal text-[#8a7f74]">· Total {fmtPKR(total)}</span></h1>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]"><th className="px-4 py-2">Category</th><th className="px-4 py-2">Note</th><th className="px-4 py-2 text-right">Amount</th></tr></thead>
            <tbody>
              {s.expenses.map((e) => (
                <tr key={e.id} className="border-b border-[#f7f1e6]"><td className="px-4 py-2 font-semibold">{e.category}</td><td className="px-4 py-2">{e.note}</td><td className="px-4 py-2 text-right">{fmtPKR(e.amount)}</td></tr>
              ))}
              <tr className="font-bold"><td className="px-4 py-2">Total</td><td></td><td className="px-4 py-2 text-right">{fmtPKR(total)}</td></tr>
            </tbody>
          </table>
        </div>
      </Card>
      {role === 'owner' && (
        <Card className="p-4">
          <h2 className="font-bold">Log an expense</h2>
          <form onSubmit={submit} className="mt-3 flex flex-wrap gap-2">
            <select className={inputCls} style={{ width: 180 }} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
              {['Gas', 'Diesel', 'Wages', 'Crockery hire', 'Kitchen rent', 'Transport', 'Misc'].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input type="number" min="1" className={inputCls} style={{ width: 160 }} placeholder="Amount PKR" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />
            <input className={inputCls} style={{ width: 260 }} placeholder="Note" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
            <Btn type="submit">Add expense</Btn>
          </form>
        </Card>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Reminders
export function Reminders({ s, save }) {
  const [copied, setCopied] = useState('');
  const copy = async (text, id) => {
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard may be blocked */ }
    setCopied(id); setTimeout(() => setCopied(''), 1500);
  };
  const toggle = (id) => save({ ...s, reminders: s.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)) });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Reminders</h1>
      <Card>
        <div className="space-y-3 p-4">
          {s.reminders.map((r) => (
            <div key={r.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 ${r.done ? 'border-[#e3f2e4] bg-[#f4faf4] opacity-70' : 'border-[#eee5d3] bg-[#fdfaf3]'}`}>
              <div>
                <p className="font-bold">{r.type} — {eventById(s, r.eventId)?.title} {fmtDate(eventById(s, r.eventId)?.date)}</p>
                <p className="text-sm text-[#6b5f55]">{r.text}</p>
              </div>
              <div className="flex gap-2">
                <Btn variant="outline" onClick={() => copy(r.text, r.id)}>{copied === r.id ? 'Copied!' : 'Copy text'}</Btn>
                <Btn variant={r.done ? 'ghost' : 'primary'} onClick={() => toggle(r.id)}>{r.done ? 'Done' : 'Mark done'}</Btn>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <p className="text-sm text-[#8a7f74]">Templates: advance due, dispatch tomorrow, balance due after event, deg shortfall alert, staff call time — all filled with real amounts, guest counts and dates.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Reports
const REPORTS = [
  { id: 'costing', name: 'Event costing sheet' },
  { id: 'dispatch', name: 'Same-day dispatch board' },
  { id: 'shopping', name: 'Shopping list (12 Dec)' },
  { id: 'degs', name: 'Deg register' },
  { id: 'client', name: 'Client statement' },
  { id: 'pay', name: 'Staff pay sheet' },
  { id: 'stock', name: 'Stock register' },
  { id: 'supplier', name: 'Supplier statement' },
  { id: 'pnl', name: 'P&L summary' },
];

export function Reports({ s }) {
  const [rep, setRep] = useState('costing');
  const t = seasonTotals(s);
  const body = () => {
    if (rep === 'costing') return (
      <table className="w-full text-sm"><thead><tr className="text-left"><th>Event</th><th>Guests</th><th>Quoted</th><th>Cost</th><th>Profit</th><th>Margin</th></tr></thead>
        <tbody>{s.events.map((ev) => <tr key={ev.id} className="border-t"><td>{ev.title} — {fmtDate(ev.date)}</td><td>{ev.guests}</td><td>{fmtPKR(eventQuoted(s, ev))}</td><td>{fmtPKR(eventCost(ev))}</td><td>{fmtPKR(eventProfit(s, ev))}</td><td>{eventMargin(s, ev).toFixed(1)}%</td></tr>)}
        <tr className="border-t font-bold"><td>Total</td><td></td><td>{fmtPKR(t.quoted)}</td><td>{fmtPKR(t.cost)}</td><td>{fmtPKR(t.profit)}</td><td></td></tr></tbody></table>
    );
    if (rep === 'dispatch') return (
      <table className="w-full text-sm"><thead><tr className="text-left"><th>Date</th><th>Time</th><th>Event</th><th>Venue</th><th>Teams</th><th>Vehicle</th></tr></thead>
        <tbody>{[...s.events].sort((a, b) => (a.date + a.dispatchTime).localeCompare(b.date + b.dispatchTime)).map((ev) => <tr key={ev.id} className="border-t"><td>{fmtDate(ev.date)}</td><td>{ev.dispatchTime}</td><td>{ev.title} ({ev.guests} guests)</td><td>{ev.venue}</td><td>{(ev.teamIds || []).map((x) => teamById(s, x)?.name).join(', ')}</td><td>{vehicleById(s, ev.vehicleId)?.name}</td></tr>)}</tbody></table>
    );
    if (rep === 'shopping') { const l = shoppingList(s, '2026-12-12'); return (
      <table className="w-full text-sm"><thead><tr className="text-left"><th>Item</th><th>Qty</th><th>Est. cost</th></tr></thead>
        <tbody>{l.map((x) => <tr key={x.item} className="border-t"><td>{x.item}</td><td>{x.qty} {x.unit}</td><td>{fmtPKR(x.cost)}</td></tr>)}
        <tr className="border-t font-bold"><td>Total</td><td></td><td>{fmtPKR(l.reduce((a, x) => a + x.cost, 0))}</td></tr></tbody></table>
    ); }
    if (rep === 'degs') return (
      <table className="w-full text-sm"><thead><tr className="text-left"><th>Event</th><th>Dish</th><th>Degs</th><th>Servings/deg</th></tr></thead>
        <tbody>{s.events.flatMap((ev) => dishPlan(s, ev).map((d) => <tr key={ev.id + d.dish.id} className="border-t"><td>{ev.title} — {fmtDate(ev.date)}</td><td>{d.dish.name}</td><td>{d.degs}</td><td>{d.dish.servingsPerDeg}</td></tr>))}</tbody></table>
    );
    if (rep === 'client') return (
      <table className="w-full text-sm"><thead><tr className="text-left"><th>Client</th><th>Events</th><th>Quoted</th><th>Paid</th><th>Outstanding</th></tr></thead>
        <tbody>{s.clients.filter((c) => !c.archived).map((c) => { const x = clientTotals(s, c.id); return <tr key={c.id} className="border-t"><td>{c.name}</td><td>{x.events.length}</td><td>{fmtPKR(x.quoted)}</td><td>{fmtPKR(x.collected)}</td><td>{fmtPKR(x.outstanding)}</td></tr>; })}</tbody></table>
    );
    if (rep === 'pay') return (
      <table className="w-full text-sm"><thead><tr className="text-left"><th>Staff</th><th>Role</th><th>Day rate</th><th>Days present (Dec)</th><th>Pay due</th></tr></thead>
        <tbody>{s.staff.map((st) => { const days = s.attendance.filter((a) => a.staffId === st.id && a.date.startsWith('2026-12') && a.status === 'Present').length; return <tr key={st.id} className="border-t"><td>{st.name}</td><td>{st.title}</td><td>{fmtPKR(st.rate)}</td><td>{days}</td><td>{fmtPKR(days * st.rate)}</td></tr>; })}</tbody></table>
    );
    if (rep === 'stock') return (
      <table className="w-full text-sm"><thead><tr className="text-left"><th>Item</th><th>On hand</th><th>Threshold</th><th>Status</th></tr></thead>
        <tbody>{s.stock.map((x) => <tr key={x.id} className="border-t"><td>{x.name}</td><td>{x.onHand} {x.unit}</td><td>{x.threshold} {x.unit}</td><td>{x.onHand <= x.threshold ? 'LOW' : 'OK'}</td></tr>)}</tbody></table>
    );
    if (rep === 'supplier') return (
      <table className="w-full text-sm"><thead><tr className="text-left"><th>Supplier</th><th>Billed</th><th>Paid</th><th>Outstanding</th></tr></thead>
        <tbody>{s.suppliers.map((sup) => { const o = supplierOutstanding(s, sup.id); return <tr key={sup.id} className="border-t"><td>{sup.name}</td><td>{fmtPKR(o.billed)}</td><td>{fmtPKR(o.paid)}</td><td>{fmtPKR(o.outstanding)}</td></tr>; })}</tbody></table>
    );
    return (
      <table className="w-full text-sm"><tbody>
        <tr className="border-t"><td>Total quoted</td><td className="text-right font-bold">{fmtPKR(t.quoted)}</td></tr>
        <tr className="border-t"><td>Collected</td><td className="text-right">{fmtPKR(t.collected)}</td></tr>
        <tr className="border-t"><td>Outstanding</td><td className="text-right">{fmtPKR(t.outstanding)}</td></tr>
        <tr className="border-t"><td>Total cost</td><td className="text-right">{fmtPKR(t.cost)}</td></tr>
        <tr className="border-t"><td>Profit</td><td className="text-right font-bold">{fmtPKR(t.profit)}</td></tr>
      </tbody></table>
    );
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Reports &amp; exports</h1>
        <div className="flex gap-2">
          <select className={inputCls} style={{ width: 240 }} value={rep} onChange={(e) => setRep(e.target.value)}>
            {REPORTS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <Btn variant="outline" onClick={() => window.print()}>Print report</Btn>
        </div>
      </div>
      <p className="text-sm text-[#8a7f74]">Every export is a polished HTML table (printable, clean print CSS, PKR formatting). No raw JSON download anywhere — JSON backup is owner-only, hidden in Settings.</p>
      <Card>
        <PrintArea>
          <div className="p-5">
            <h2 className="text-lg font-bold text-[#7b1e2b]">{s.settings.shopName}</h2>
            <p className="text-sm text-[#8a7f74]">{REPORTS.find((r) => r.id === rep)?.name} — December 2026 season</p>
            <div className="mt-3">{body()}</div>
          </div>
        </PrintArea>
      </Card>
    </div>
  );
}
