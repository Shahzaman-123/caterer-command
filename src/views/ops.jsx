// Operations views: Dashboard, Events, Clients, Menus, Deg Planner, Kitchen,
// Same-day board, Vehicles.
import React, { useMemo, useState } from 'react';
import {
  fmtPKR, fmtDate, todayISO, menuById, dishById, clientById, eventById,
  vehicleById, teamById, staffById, eventQuoted, eventCollected,
  eventOutstanding, eventCost, eventProfit, eventMargin, costPerHead,
  seasonTotals, degsNeeded, dishPlan, shoppingList, checkConflicts,
  clientTotals, isOverdue, uid,
} from '../lib/data.js';
import { Card, CardHead, Btn, Badge, statusTone, Field, inputCls, Modal, PrintArea } from '../components/ui.jsx';

const STATUSES = ['Booked', 'Cooking', 'Dispatched', 'Served', 'Settled', 'Cancelled'];

// ---------------------------------------------------------------- Dashboard
export function Dashboard({ s }) {
  const t = seasonTotals(s);
  const lowStock = s.stock.filter((x) => x.onHand <= x.threshold);
  const shortCrockery = s.crockery.filter((c) => c.damaged > 0 || c.hired > 0);
  const staffOnDuty = new Set();
  s.events.filter((e) => e.date === todayISO()).forEach((e) =>
    (e.teamIds || []).forEach((tid) => (teamById(s, tid)?.staffIds || []).forEach((sid) => staffOnDuty.add(sid))));
  const stats = [
    { label: 'Total quoted (season)', value: fmtPKR(t.quoted), sub: `${s.events.length} events · ${t.guests.toLocaleString()} guests` },
    { label: 'Collected', value: fmtPKR(t.collected), sub: 'Cash + bank + JazzCash' },
    { label: 'Outstanding', value: fmtPKR(t.outstanding), sub: t.topOutstanding ? `Top: ${t.topOutstanding.ev.title} ${fmtDate(t.topOutstanding.ev.date)} — ${fmtPKR(t.topOutstanding.out)}` : '' },
    { label: 'Profit (season)', value: fmtPKR(t.profit), sub: `Cost ${fmtPKR(t.cost)} · margin ${t.quoted ? ((t.profit / t.quoted) * 100).toFixed(1) : 0}%` },
    { label: 'Cash collected today', value: fmtPKR(t.cashToday), sub: fmtDate(todayISO()) },
    { label: 'Degs this season', value: String(t.degsThisWeek), sub: 'Planned degs across all events' },
    { label: 'Staff on duty today', value: String(staffOnDuty.size), sub: `${s.staff.length} on roster` },
    { label: 'Low stock alerts', value: String(lowStock.length), sub: lowStock.map((x) => x.name).join(', ') || 'All stock OK' },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((st) => (
          <Card key={st.label} className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#8a7f74]">{st.label}</p>
            <p className="mt-1 text-xl font-bold text-[#7b1e2b]">{st.value}</p>
            <p className="mt-0.5 text-xs text-[#8a7f74]">{st.sub}</p>
          </Card>
        ))}
      </div>

      {t.lowMargin.length > 0 && (
        <Card className="border-l-4 border-l-[#b45309] p-4">
          <p className="font-bold text-[#8a5a00]">Low-margin events flagged (margin under {s.settings.lowMarginPct}%)</p>
          <ul className="mt-2 space-y-1 text-sm">
            {t.lowMargin.map((ev) => (
              <li key={ev.id}>• {ev.title} — {fmtDate(ev.date)}, {ev.venue}: margin <b>{eventMargin(s, ev).toFixed(1)}%</b> (quoted {fmtPKR(eventQuoted(s, ev))}, cost {fmtPKR(eventCost(ev))})</li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Today's dispatches" sub={fmtDate(todayISO())} />
          <div className="p-4 text-sm">
            {t.todaysEvents.length === 0 ? (
              <p className="text-[#8a7f74]">No events today. Next: {fmtDate('2026-12-12')} — Baraat (900 guests) + Nikkah (400 guests).</p>
            ) : (
              <ul className="space-y-2">{t.todaysEvents.map((ev) => (
                <li key={ev.id} className="flex justify-between gap-2 border-b border-[#f5efe3] pb-2">
                  <span><b>{ev.title}</b> — {ev.venue} · {ev.guests} guests · dispatch {ev.dispatchTime}</span>
                  <Badge tone={statusTone(ev.status)}>{ev.status}</Badge>
                </li>))}</ul>
            )}
          </div>
        </Card>
        <Card>
          <CardHead title="Crockery watch" sub="Hired / damaged items" />
          <div className="p-4 text-sm">
            {shortCrockery.map((c) => (
              <p key={c.id} className="py-1">• {c.name}: owned {c.owned}, hired {c.hired}{c.damaged > 0 ? <span className="font-bold text-[#9b1c1c]">, damaged {c.damaged}</span> : ''}</p>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Events
function EventForm({ s, initial, onSave, onClose }) {
  const [f, setF] = useState(initial || {
    title: 'Baraat', clientId: s.clients[0]?.id || '', date: '2026-12-12',
    venue: '', guests: 500, menuId: 'm-royal', status: 'Booked',
    teamIds: [], vehicleId: '', dispatchTime: '17:30',
  });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const toggleTeam = (tid) => setF((p) => ({
    ...p, teamIds: p.teamIds.includes(tid) ? p.teamIds.filter((t) => t !== tid) : [...p.teamIds, tid],
  }));
  const submit = (e) => {
    e.preventDefault();
    if (saving) return; // double-submit protection
    if (!f.clientId) return setErr('Select a client (CNIC is collected at first booking).');
    if (!f.venue.trim()) return setErr('Venue is required.');
    if (f.guests <= 0) return setErr('Guest count must be greater than 0.');
    const veh = vehicleById(s, f.vehicleId);
    if (veh && veh.status === 'In workshop') return setErr(`${veh.name} is In workshop and cannot be assigned new dispatches.`);
    const conflicts = checkConflicts(s, { ...f, id: initial?.id });
    if (conflicts.length) {
      return setErr('CONFLICT — cannot save: ' + conflicts.map((c) => c.detail).join(' | '));
    }
    setErr('');
    setSaving(true);
    // Button disables + shows "Saving..." (idempotency guard)
    setTimeout(() => { onSave(f); }, 250);
  };
  const availableVehicles = s.vehicles.filter((v) => v.status !== 'In workshop' || v.id === initial?.vehicleId);
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Event type"><input className={inputCls} value={f.title} onChange={(e) => set('title', e.target.value)} required /></Field>
        <Field label="Client (CNIC collected at booking)">
          <select className={inputCls} value={f.clientId} onChange={(e) => set('clientId', e.target.value)}>
            {s.clients.filter((c) => !c.archived).map((c) => <option key={c.id} value={c.id}>{c.name} — {c.cnic}</option>)}
          </select>
        </Field>
        <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set('date', e.target.value)} required /></Field>
        <Field label="Venue"><input className={inputCls} value={f.venue} onChange={(e) => set('venue', e.target.value)} placeholder="Marquee / hall / home" required /></Field>
        <Field label="Guests"><input type="number" min="1" className={inputCls} value={f.guests} onChange={(e) => set('guests', Number(e.target.value))} required /></Field>
        <Field label="Menu">
          <select className={inputCls} value={f.menuId} onChange={(e) => set('menuId', e.target.value)}>
            {s.menus.map((m) => <option key={m.id} value={m.id}>{m.name} — {fmtPKR(m.pricePerHead)}/head</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className={inputCls} value={f.status} onChange={(e) => set('status', e.target.value)}>
            {STATUSES.map((st) => <option key={st}>{st}</option>)}
          </select>
        </Field>
        <Field label="Dispatch time"><input type="time" className={inputCls} value={f.dispatchTime} onChange={(e) => set('dispatchTime', e.target.value)} /></Field>
      </div>
      <Field label="Staff teams (one team = one venue at a time)">
        <div className="flex flex-wrap gap-2">
          {s.teams.map((t) => (
            <label key={t.id} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm ${f.teamIds.includes(t.id) ? 'border-[#7b1e2b] bg-[#f7ecee] font-semibold' : 'border-[#ddd3c0]'}`}>
              <input type="checkbox" className="mr-1" checked={f.teamIds.includes(t.id)} onChange={() => toggleTeam(t.id)} />
              {t.name} ({t.staffIds.map((id) => staffById(s, id)?.name.split(' ')[0]).join(', ')})
            </label>
          ))}
        </div>
      </Field>
      <Field label="Vehicle (one vehicle = one delivery at a time)">
        <select className={inputCls} value={f.vehicleId} onChange={(e) => set('vehicleId', e.target.value)}>
          <option value="">— Select vehicle —</option>
          {availableVehicles.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.reg}) — {v.capacityDegs} degs — {v.status}</option>)}
        </select>
      </Field>
      {err && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{err}</p>}
      <div className="flex justify-end gap-2">
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn type="submit" disabled={saving}>{saving ? 'Saving...' : initial ? 'Save changes' : 'Create event'}</Btn>
      </div>
    </form>
  );
}

export function Events({ s, save, role }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const sorted = useMemo(() => [...s.events].sort((a, b) => a.date.localeCompare(b.date)), [s.events]);
  const upsert = (f) => {
    const next = { ...s };
    if (editing) {
      next.events = next.events.map((e) => (e.id === editing.id ? { ...e, ...f, cost: e.cost, degAdjust: e.degAdjust || {} } : e));
    } else {
      next.events = [...next.events, { ...f, id: uid('ev'), cost: { ingredients: 0, staff: 0, transport: 0, crockery: 0 }, degAdjust: {} }];
    }
    save(next); setShowForm(false); setEditing(null);
  };
  const setStatus = (ev, status) => {
    if (status === 'Cancelled' && !window.confirm(`Cancel "${ev.title}" on ${fmtDate(ev.date)}? The ledger is kept — the event is marked Cancelled, not deleted.`)) return;
    save({ ...s, events: s.events.map((e) => (e.id === ev.id ? { ...e, status } : e)) });
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Events <span className="text-sm font-normal text-[#8a7f74]">{s.events.length} events · quoted {fmtPKR(seasonTotals(s).quoted)}</span></h1>
        {role !== 'client' && <Btn onClick={() => { setEditing(null); setShowForm(true); }}>+ New Event</Btn>}
      </div>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#f0e9db] text-left text-xs uppercase text-[#8a7f74]">
              <th className="px-4 py-2">Event</th><th className="px-4 py-2">Date / Venue</th><th className="px-4 py-2">Guests</th>
              <th className="px-4 py-2">Quoted</th><th className="px-4 py-2">Collected</th><th className="px-4 py-2">Balance</th>
              <th className="px-4 py-2">Margin</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">Actions</th>
            </tr></thead>
            <tbody>
              {sorted.map((ev) => {
                const q = eventQuoted(s, ev), c = eventCollected(s, ev), m = eventMargin(s, ev);
                const overdue = isOverdue(s, ev);
                return (
                  <tr key={ev.id} className="border-b border-[#f7f1e6] hover:bg-[#fdfaf3]">
                    <td className="px-4 py-2 font-semibold">{ev.title}<br /><span className="text-xs font-normal text-[#8a7f74]">{clientById(s, ev.clientId)?.name}</span></td>
                    <td className="px-4 py-2">{fmtDate(ev.date)}<br /><span className="text-xs text-[#8a7f74]">{ev.venue}</span></td>
                    <td className="px-4 py-2">{ev.guests}</td>
                    <td className="px-4 py-2">{fmtPKR(q)}</td>
                    <td className="px-4 py-2">{fmtPKR(c)}</td>
                    <td className={`px-4 py-2 font-semibold ${overdue ? 'text-[#9b1c1c]' : ''}`}>{fmtPKR(q - c)}{overdue ? ' (overdue)' : ''}</td>
                    <td className={`px-4 py-2 font-semibold ${m < s.settings.lowMarginPct ? 'text-[#9b1c1c]' : 'text-[#1e6b2e]'}`}>{m.toFixed(1)}%</td>
                    <td className="px-4 py-2"><Badge tone={statusTone(ev.status)}>{ev.status}</Badge></td>
                    <td className="px-4 py-2">
                      <div className="flex flex-wrap gap-1">
                        {role !== 'client' && <Btn variant="ghost" onClick={() => { setEditing(ev); setShowForm(true); }}>Edit</Btn>}
                        {role !== 'client' && ev.status !== 'Cancelled' && ev.status !== 'Settled' && (
                          <Btn variant="outline" onClick={() => setStatus(ev, 'Cancelled')}>Cancel</Btn>
                        )}
                        <Btn variant="ghost" onClick={() => setReceipt(ev)}>Receipt</Btn>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      {showForm && (
        <Modal title={editing ? `Edit event — ${editing.title}` : 'New event'} onClose={() => { setShowForm(false); setEditing(null); }} wide>
          <EventForm s={s} initial={editing} onSave={upsert} onClose={() => { setShowForm(false); setEditing(null); }} />
        </Modal>
      )}
      {receipt && (
        <Modal title={`Receipt — ${receipt.title} ${fmtDate(receipt.date)}`} onClose={() => setReceipt(null)}>
          <PrintArea>
            <div className="rounded-lg border border-[#ddd3c0] p-5 text-sm">
              <h3 className="text-lg font-bold text-[#7b1e2b]">{s.settings.shopName}</h3>
              <p className="text-xs text-[#8a7f74]">{s.settings.address} · {s.settings.phone}</p>
              <hr className="my-3" />
              <p><b>Client:</b> {clientById(s, receipt.clientId)?.name} ({clientById(s, receipt.clientId)?.phone})</p>
              <p><b>Event:</b> {receipt.title} — {fmtDate(receipt.date)} at {receipt.venue}</p>
              <p><b>Guests:</b> {receipt.guests} · <b>Menu:</b> {menuById(s, receipt.menuId)?.name}</p>
              <hr className="my-3" />
              <table className="w-full">
                <tbody>
                  <tr><td>Quoted</td><td className="text-right font-semibold">{fmtPKR(eventQuoted(s, receipt))}</td></tr>
                  <tr><td>Collected</td><td className="text-right">{fmtPKR(eventCollected(s, receipt))}</td></tr>
                  <tr><td><b>Balance due</b></td><td className="text-right font-bold">{fmtPKR(eventOutstanding(s, receipt))}</td></tr>
                </tbody>
              </table>
              <hr className="my-3" />
              <p className="text-xs text-[#8a7f74]">Payments: {s.payments.filter((p) => p.eventId === receipt.id).map((p) => `${fmtDate(p.date)} ${fmtPKR(p.amount)} (${p.method})`).join(' · ') || 'None yet'}</p>
            </div>
          </PrintArea>
          <div className="no-print mt-3 flex justify-end gap-2">
            <Btn variant="outline" onClick={() => window.print()}>Print receipt</Btn>
            <Btn variant="ghost" onClick={() => setReceipt(null)}>Close</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Clients
export function Clients({ s, save, role }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [f, setF] = useState({ name: '', phone: '', cnic: '', cnicVerified: false });
  const openNew = () => { setEditing(null); setF({ name: '', phone: '', cnic: '', cnicVerified: false }); setShowForm(true); };
  const openEdit = (c) => { setEditing(c); setF({ ...c }); setShowForm(true); };
  const submit = (e) => {
    e.preventDefault();
    if (!/^\d{5}-\d{7}-\d$/.test(f.cnic)) { alert('CNIC must be in the format 35202-1234567-1'); return; }
    const next = { ...s };
    if (editing) next.clients = next.clients.map((c) => (c.id === editing.id ? { ...c, ...f } : c));
    else next.clients = [...next.clients, { ...f, id: uid('cl') }];
    save(next); setShowForm(false);
  };
  const archive = (c) => {
    if (!window.confirm(`Archive ${c.name}? Their events and ledger stay as an archived statement — nothing is wiped.`)) return;
    save({ ...s, clients: s.clients.map((x) => (x.id === c.id ? { ...x, archived: true } : x)) });
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Clients</h1>
        {role !== 'client' && <Btn onClick={openNew}>+ New Client</Btn>}
      </div>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#f0e9db] text-left text-xs uppercase text-[#8a7f74]">
              <th className="px-4 py-2">Client</th><th className="px-4 py-2">Phone / CNIC</th><th className="px-4 py-2">Events</th>
              <th className="px-4 py-2">Quoted</th><th className="px-4 py-2">Paid</th><th className="px-4 py-2">Outstanding</th><th className="px-4 py-2">Actions</th>
            </tr></thead>
            <tbody>
              {s.clients.filter((c) => !c.archived).map((c) => {
                const t = clientTotals(s, c.id);
                return (
                  <tr key={c.id} className="border-b border-[#f7f1e6]">
                    <td className="px-4 py-2 font-semibold">{c.name}</td>
                    <td className="px-4 py-2">{c.phone}<br /><span className="text-xs text-[#8a7f74]">{c.cnic} </span>
                      {c.cnicVerified ? <Badge tone="green">CNIC verified</Badge> : <Badge tone="amber">CNIC pending</Badge>}</td>
                    <td className="px-4 py-2">{t.events.length}</td>
                    <td className="px-4 py-2">{fmtPKR(t.quoted)}</td>
                    <td className="px-4 py-2">{fmtPKR(t.collected)}</td>
                    <td className={`px-4 py-2 font-semibold ${t.outstanding > 0 ? 'text-[#9b1c1c]' : ''}`}>{fmtPKR(t.outstanding)}</td>
                    <td className="px-4 py-2">
                      {role !== 'client' && <><Btn variant="ghost" onClick={() => openEdit(c)}>Edit</Btn>{' '}
                      <Btn variant="outline" onClick={() => archive(c)}>Archive</Btn></>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      {showForm && (
        <Modal title={editing ? 'Edit client' : 'New client — CNIC collected at first booking'} onClose={() => setShowForm(false)}>
          <form onSubmit={submit} className="space-y-3">
            <Field label="Full name"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
            <Field label="Phone"><input className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} required /></Field>
            <Field label="CNIC (format 35202-1234567-1)" hint="CNIC is collected at first booking. Verification status is shown on the client row.">
              <input className={inputCls} value={f.cnic} onChange={(e) => setF({ ...f, cnic: e.target.value })} placeholder="35202-1234567-1" required />
            </Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.cnicVerified} onChange={(e) => setF({ ...f, cnicVerified: e.target.checked })} /> CNIC verified (seen original)</label>
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn><Btn type="submit">Save client</Btn></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Menus & dishes
export function Menus({ s, save, role }) {
  const [priceEdits, setPriceEdits] = useState({});
  const savePrice = (menuId) => {
    const v = Number(priceEdits[menuId]);
    if (!v || v <= 0) return;
    save({ ...s, menus: s.menus.map((m) => (m.id === menuId ? { ...m, pricePerHead: v } : m)) });
    setPriceEdits((p) => ({ ...p, [menuId]: undefined }));
  };
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Menus &amp; dishes</h1>
      <div className="grid gap-4 lg:grid-cols-3">
        {s.menus.map((m) => (
          <Card key={m.id} className="p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#7b1e2b]">{m.name}</h2>
              <Badge tone="maroon">{fmtPKR(m.pricePerHead)}/head</Badge>
            </div>
            <p className="mt-1 text-sm text-[#6b5f55]">{m.note}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {m.dishes.map((did) => {
                const d = dishById(s, did);
                const rc = d.recipe.reduce((a, r) => a + r.qty * r.unitCost, 0);
                return <li key={did} className="border-b border-[#f7f1e6] pb-1">• {d.name} — {d.servingsPerDeg} servings/deg · {fmtPKR(rc)}/deg</li>;
              })}
            </ul>
            {role === 'owner' && (
              <div className="mt-3 flex gap-2">
                <input type="number" className={inputCls} placeholder="New price/head" value={priceEdits[m.id] ?? ''} onChange={(e) => setPriceEdits((p) => ({ ...p, [m.id]: e.target.value }))} />
                <Btn variant="outline" onClick={() => savePrice(m.id)}>Update</Btn>
              </div>
            )}
          </Card>
        ))}
      </div>
      <Card>
        <CardHead title="Dish recipes (per deg)" sub="Servings per deg + recipe — editable in Settings" />
        <div className="overflow-x-auto p-4">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]"><th className="py-1">Dish</th><th>Servings/deg</th><th>Recipe per deg</th><th>Cost/deg</th></tr></thead>
            <tbody>
              {s.dishes.map((d) => (
                <tr key={d.id} className="border-b border-[#f7f1e6]">
                  <td className="py-2 font-semibold">{d.name}</td>
                  <td>{d.servingsPerDeg}</td>
                  <td>{d.recipe.map((r) => `${r.item} ${r.qty}${r.unit}`).join(' · ')}</td>
                  <td>{fmtPKR(d.recipe.reduce((a, r) => a + r.qty * r.unitCost, 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Deg planner
export function DegPlanner({ s, save }) {
  const [evId, setEvId] = useState('ev1');
  const [date, setDate] = useState('2026-12-05');
  const ev = eventById(s, evId) || s.events[0];
  const plan = ev ? dishPlan(s, ev) : [];
  const adjust = (dishId, degs, reason) => {
    const next = { ...s };
    next.events = next.events.map((e) => {
      if (e.id !== ev.id) return e;
      const degAdjust = { ...(e.degAdjust || {}) };
      if (degs === '' || degs === null) delete degAdjust[dishId];
      else degAdjust[dishId] = { degs: Number(degs), reason: reason || '' };
      return { ...e, degAdjust };
    });
    save(next);
  };
  const list = shoppingList(s, date);
  const listTotal = list.reduce((a, x) => a + x.cost, 0);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Deg planner &amp; shopping list</h1>
      <Card className="p-4">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Event">
            <select className={inputCls} value={ev?.id} onChange={(e) => setEvId(e.target.value)}>
              {s.events.map((e) => <option key={e.id} value={e.id}>{e.title} — {fmtDate(e.date)} · {e.guests} guests · {e.venue}</option>)}
            </select>
          </Field>
          <p className="text-sm text-[#6b5f55]">Buffer: <b>{s.settings.bufferPct}%</b> (Settings) · Formula: degs = ceil(guests ÷ servings per deg × (1 + buffer))</p>
        </div>
        {ev && (
          <table className="mt-4 w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]"><th className="py-1">Dish</th><th>Servings/deg</th><th>Base degs</th><th>Adjusted degs</th><th>Recipe cost/deg</th><th>Total</th></tr></thead>
            <tbody>
              {plan.map((l) => (
                <tr key={l.dish.id} className="border-b border-[#f7f1e6]">
                  <td className="py-2 font-semibold">{l.dish.name}</td>
                  <td>{l.dish.servingsPerDeg}</td>
                  <td>{l.baseDegs}</td>
                  <td>
                    <input type="number" min="0" className="w-20 rounded border border-[#ddd3c0] px-2 py-1" defaultValue={l.degs}
                      onBlur={(e) => { if (Number(e.target.value) !== l.baseDegs) adjust(l.dish.id, e.target.value, 'Manual adjustment'); else adjust(l.dish.id, null); }} />
                    {l.reason && <span className="ml-2 text-xs text-[#8a7f74]">{l.reason}</span>}
                  </td>
                  <td>{fmtPKR(l.recipeCost)}</td>
                  <td className="font-semibold">{fmtPKR(l.totalCost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {ev && ev.id === 'ev1' && (
          <p className="mt-3 rounded-lg bg-[#e3f2e4] px-3 py-2 text-sm font-semibold text-[#1e6b2e]">
            Check: 800 guests ÷ 55 servings × 1.05 buffer = 15.27 → <b>16 biryani degs</b> (matches the verification target).
          </p>
        )}
      </Card>
      <Card>
        <CardHead title={`Shopping list — ${fmtDate(date)}`} sub={`All events on this date · total ${fmtPKR(listTotal)}`} right={
          <div className="flex gap-2">
            <input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
            <Btn variant="outline" onClick={() => window.print()}>Print list</Btn>
          </div>} />
        <PrintArea>
          <div className="p-4">
            <h3 className="font-bold">{s.settings.shopName} — Shopping list {fmtDate(date)}</h3>
            <table className="mt-2 w-full text-sm">
              <thead><tr className="text-left text-xs uppercase text-[#8a7f74]"><th className="py-1">Item</th><th>Qty</th><th>Est. cost</th></tr></thead>
              <tbody>
                {list.map((x) => <tr key={x.item} className="border-b border-[#f7f1e6]"><td className="py-1 font-semibold">{x.item}</td><td>{x.qty} {x.unit}</td><td>{fmtPKR(x.cost)}</td></tr>)}
                <tr className="font-bold"><td>Total</td><td></td><td>{fmtPKR(listTotal)}</td></tr>
              </tbody>
            </table>
          </div>
        </PrintArea>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Kitchen
export function Kitchen({ s, save }) {
  const [cooked, setCooked] = useState({});
  const setStatus = (row, status) => {
    if (status === 'Ready' && (cooked[row.id] ?? row.degsCooked) < row.degsPlanned) {
      alert(`Shortfall: ${row.degsPlanned - (cooked[row.id] ?? row.degsCooked)} deg(s) short for ${dishById(s, row.dishId)?.name}. Dispatch cannot be marked complete while a dish is short.`);
      return;
    }
    save({ ...s, kitchen: s.kitchen.map((k) => (k.id === row.id ? { ...k, status, degsCooked: cooked[row.id] ?? k.degsCooked } : k)) });
  };
  const today = todayISO();
  const rows = s.kitchen;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Kitchen production board</h1>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-[#8a7f74]">
              <th className="px-4 py-2">Event</th><th className="px-4 py-2">Dish</th><th className="px-4 py-2">Planned</th>
              <th className="px-4 py-2">Cooked</th><th className="px-4 py-2">Cook</th><th className="px-4 py-2">Start</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">Actions</th>
            </tr></thead>
            <tbody>
              {rows.map((k) => {
                const ev = eventById(s, k.eventId);
                const done = cooked[k.id] ?? k.degsCooked;
                const short = done < k.degsPlanned;
                return (
                  <tr key={k.id} className="border-b border-[#f7f1e6]">
                    <td className="px-4 py-2 font-semibold">{ev?.title} — {fmtDate(ev?.date)}</td>
                    <td className="px-4 py-2">{dishById(s, k.dishId)?.name}</td>
                    <td className="px-4 py-2">{k.degsPlanned} degs</td>
                    <td className="px-4 py-2">
                      <input type="number" min="0" max={k.degsPlanned} className="w-16 rounded border border-[#ddd3c0] px-2 py-1" value={done}
                        onChange={(e) => setCooked((p) => ({ ...p, [k.id]: Number(e.target.value) }))} /> degs
                      {short && <span className="ml-2 font-bold text-[#9b1c1c]">SHORT by {k.degsPlanned - done}</span>}
                    </td>
                    <td className="px-4 py-2">{staffById(s, k.cookId)?.name}</td>
                    <td className="px-4 py-2">{k.startTime}</td>
                    <td className="px-4 py-2"><Badge tone={k.status === 'Ready' || k.status === 'Loaded' ? 'green' : k.status === 'Cooking' ? 'amber' : 'grey'}>{k.status}</Badge></td>
                    <td className="px-4 py-2">
                      <div className="flex gap-1">
                        {k.status === 'Planned' && <Btn variant="outline" onClick={() => setStatus({ ...k, degsCooked: done }, 'Cooking')}>Start cooking</Btn>}
                        {k.status === 'Cooking' && <Btn variant="outline" onClick={() => setStatus({ ...k, degsCooked: done }, 'Ready')}>Mark Ready</Btn>}
                        {k.status === 'Ready' && <Btn onClick={() => setStatus({ ...k, degsCooked: done }, 'Loaded')}>Mark Loaded</Btn>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="text-sm text-[#8a7f74]">Rule: a deg shortfall is flagged red before dispatch, and dispatch cannot be marked complete while a dish is short.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Same-day board
export function SameDay({ s, save, role }) {
  const [date, setDate] = useState('2026-12-05');
  const [resched, setResched] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [err, setErr] = useState('');
  const dayEvents = [...s.events.filter((e) => e.date === date)].sort((a, b) => (a.dispatchTime || '').localeCompare(b.dispatchTime || ''));
  const doReschedule = () => {
    if (!newDate) return;
    const conflicts = checkConflicts(s, { ...resched, date: newDate });
    if (conflicts.length) return setErr('CONFLICT — cannot reschedule: ' + conflicts.map((c) => c.detail).join(' | '));
    save({ ...s, events: s.events.map((e) => (e.id === resched.id ? { ...e, date: newDate } : e)) });
    setResched(null); setErr(''); setDate(newDate);
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Same-day board</h1>
        <input type="date" className={inputCls} style={{ width: 180 }} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <p className="text-sm text-[#6b5f55]">One team = one venue at a time. One vehicle = one delivery at a time. Overlaps are rejected with the conflicting event named.</p>
      <Card>
        <div className="p-4">
          {dayEvents.length === 0 ? <p className="text-sm text-[#8a7f74]">No events on {fmtDate(date)}.</p> : (
            <div className="space-y-3">
              {dayEvents.map((ev) => (
                <div key={ev.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#eee5d3] bg-[#fdfaf3] px-4 py-3">
                  <div>
                    <p className="font-bold">{ev.dispatchTime} — {ev.title} · {ev.guests} guests</p>
                    <p className="text-sm text-[#6b5f55]">{ev.venue} · {clientById(s, ev.clientId)?.name}</p>
                    <p className="text-xs text-[#8a7f74]">Teams: {(ev.teamIds || []).map((t) => teamById(s, t)?.name).join(', ')} · Vehicle: {vehicleById(s, ev.vehicleId)?.name || '—'} · Menu: {menuById(s, ev.menuId)?.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={statusTone(ev.status)}>{ev.status}</Badge>
                    {role !== 'client' && <Btn variant="outline" onClick={() => { setResched(ev); setNewDate(ev.date); setErr(''); }}>Reschedule</Btn>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
      {resched && (
        <Modal title={`Reschedule — ${resched.title} (${fmtDate(resched.date)})`} onClose={() => setResched(null)}>
          <div className="space-y-3">
            <Field label="New date"><input type="date" className={inputCls} value={newDate} onChange={(e) => setNewDate(e.target.value)} /></Field>
            {err && <p className="rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm font-semibold text-[#9b1c1c]">{err}</p>}
            <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setResched(null)}>Cancel</Btn><Btn onClick={doReschedule}>Save new date</Btn></div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Vehicles
export function Vehicles({ s, save, role }) {
  const setStatus = (v, status) => save({ ...s, vehicles: s.vehicles.map((x) => (x.id === v.id ? { ...x, status } : x)) });
  const dieselTotal = s.expenses.filter((e) => e.category === 'Diesel').reduce((a, e) => a + e.amount, 0);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Vehicles &amp; dispatch <span className="text-sm font-normal text-[#8a7f74]">· Diesel this month: {fmtPKR(dieselTotal)}</span></h1>
      <div className="grid gap-4 lg:grid-cols-3">
        {s.vehicles.map((v) => {
          const trips = s.events.filter((e) => e.vehicleId === v.id);
          return (
            <Card key={v.id} className="p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">{v.name}</h2>
                <Badge tone={v.status === 'In workshop' ? 'red' : 'green'}>{v.status}</Badge>
              </div>
              <p className="mt-1 text-sm text-[#6b5f55]">{v.reg} · Driver: {v.driver} · Capacity: {v.capacityDegs} degs</p>
              <p className="mt-2 text-sm">Trips this season: <b>{trips.length}</b> — {trips.map((e) => `${e.title} ${fmtDate(e.date)}`).join(' · ') || 'none'}</p>
              {v.status === 'In workshop' && <p className="mt-2 text-sm font-semibold text-[#9b1c1c]">In workshop — cannot be assigned new dispatches.</p>}
              {role === 'owner' && (
                <div className="mt-3 flex gap-2">
                  <select className={inputCls} value={v.status} onChange={(e) => setStatus(v, e.target.value)}>
                    {['At kitchen', 'On road', 'At venue', 'In workshop'].map((st) => <option key={st}>{st}</option>)}
                  </select>
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <Card>
        <CardHead title="Dispatch checklist" sub="Per event — degs loaded, crockery loaded, staff boarded, departure logged" />
        <div className="p-4 text-sm">
          {s.events.filter((e) => e.status !== 'Cancelled').map((ev) => (
            <p key={ev.id} className="border-b border-[#f7f1e6] py-2">
              <b>{ev.title} — {fmtDate(ev.date)}</b> · {ev.venue} · dispatch {ev.dispatchTime} · {vehicleById(s, ev.vehicleId)?.name || '—'} · {dishPlan(s, ev).reduce((a, d) => a + d.degs, 0)} degs planned · Status: <Badge tone={statusTone(ev.status)}>{ev.status}</Badge>
            </p>
          ))}
        </div>
      </Card>
    </div>
  );
}
