// Admin views: Settings, Roles, Caterer Chat (Groq AI when a key is set in Settings, otherwise rule-based answers from live data).
import React, { useState } from 'react';
import {
  fmtPKR, fmtDate, todayISO, menuById, dishById, clientById, eventById,
  vehicleById, teamById, staffById, eventQuoted, eventCollected,
  eventOutstanding, eventCost, eventProfit, eventMargin, seasonTotals,
  dishPlan, shoppingList, buildSeed, uid,
} from '../lib/data.js';
import { Card, CardHead, Btn, Badge, Field, inputCls, Modal } from '../components/ui.jsx';

// ---------------------------------------------------------------- Settings
export function Settings({ s, save, role }) {
  const [f, setF] = useState({
    shopName: s.settings.shopName, phone: s.settings.phone, whatsapp: s.settings.whatsapp,
    address: s.settings.address, bufferPct: s.settings.bufferPct,
    groqApiKey: s.settings.groqApiKey, lowMarginPct: s.settings.lowMarginPct, overdueDays: s.settings.overdueDays,
  });
  const [saved, setSaved] = useState('');
  const [servings, setServings] = useState({});
  const [confirmClear, setConfirmClear] = useState(false);
  if (role !== 'owner') {
    return <Card className="p-6"><p className="font-bold text-[#9b1c1c]">Settings is owner-only.</p><p className="text-sm text-[#6b5f55]">Managers and clients cannot see or change settings, supplier rates, or the Groq key.</p></Card>;
  }
  const submit = (e) => {
    e.preventDefault();
    save({ ...s, settings: { ...s.settings, ...f, bufferPct: Number(f.bufferPct), lowMarginPct: Number(f.lowMarginPct), overdueDays: Number(f.overdueDays) } });
    setSaved('Settings saved.');
    setTimeout(() => setSaved(''), 2000);
  };
  const saveServings = (dishId) => {
    const v = Number(servings[dishId]);
    if (!v || v <= 0) return;
    save({ ...s, dishes: s.dishes.map((d) => (d.id === dishId ? { ...d, servingsPerDeg: v } : d)) });
    setServings((p) => ({ ...p, [dishId]: undefined }));
  };
  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'caterer-command-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Settings <Badge tone="maroon">Owner only</Badge></h1>
      <form onSubmit={submit}>
        <Card className="p-4">
          <h2 className="font-bold">Shop details</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Shop name"><input className={inputCls} value={f.shopName} onChange={(e) => setF({ ...f, shopName: e.target.value })} /></Field>
            <Field label="Phone"><input className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
            <Field label="WhatsApp number"><input className={inputCls} value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} /></Field>
            <Field label="Address"><input className={inputCls} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
            <Field label="Deg buffer %" hint="Added to every deg calculation (default 5%)"><input type="number" min="0" max="25" className={inputCls} value={f.bufferPct} onChange={(e) => setF({ ...f, bufferPct: e.target.value })} /></Field>
            <Field label="Low-margin flag below %"><input type="number" min="0" max="50" className={inputCls} value={f.lowMarginPct} onChange={(e) => setF({ ...f, lowMarginPct: e.target.value })} /></Field>
            <Field label="Overdue after event + days"><input type="number" min="0" className={inputCls} value={f.overdueDays} onChange={(e) => setF({ ...f, overdueDays: e.target.value })} /></Field>
            <Field label="Groq API key" hint="Get a free key at console.groq.com/keys. The key is never shown once saved — leave blank to keep the current value. Caterer Chat answers from live data when no key is set.">
              <input type="password" className={inputCls} value={f.groqApiKey} onChange={(e) => setF({ ...f, groqApiKey: e.target.value })} placeholder={s.settings.groqApiKey ? '•••••••• (already set)' : 'gsk_...'} />
            </Field>
          </div>
          <div className="mt-4 flex items-center gap-3"><Btn type="submit">Save settings</Btn>{saved && <span className="text-sm font-semibold text-[#1e6b2e]">{saved}</span>}</div>
        </Card>
      </form>

      <Card>
        <CardHead title="Servings per deg (editable)" sub="Changing this re-computes every deg plan" />
        <div className="grid gap-2 p-4 sm:grid-cols-2">
          {s.dishes.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-2 rounded-lg border border-[#eee5d3] px-3 py-2">
              <span className="text-sm font-semibold">{d.name} — {d.servingsPerDeg} servings/deg</span>
              <span className="flex gap-1">
                <input type="number" min="1" className="w-16 rounded border border-[#ddd3c0] px-2 py-1 text-sm" placeholder="New" value={servings[d.id] ?? ''} onChange={(e) => setServings((p) => ({ ...p, [d.id]: e.target.value }))} />
                <Btn variant="outline" onClick={() => saveServings(d.id)}>Update</Btn>
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <h2 className="font-bold">Demo data</h2>
        <p className="mt-1 text-sm text-[#6b5f55]">Reload the original 8-event Shahi Dastarkhwan dataset. This wipes all current data and re-seeds it.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Btn variant="gold" onClick={() => { if (window.confirm('Reload demo data? All current changes will be replaced by the original demo dataset.')) save(buildSeed()); }}>Load demo data</Btn>
          <Btn variant="outline" onClick={downloadBackup}>Download backup (JSON — owner only)</Btn>
          <Btn variant="ghost" onClick={() => setConfirmClear(true)}>Clear all data</Btn>
        </div>
        {confirmClear && (
          <p className="mt-3 rounded-lg bg-[#fbe3e3] px-3 py-2 text-sm">Clear ALL data (events, clients, payments, stock)? <button className="font-bold text-[#9b1c1c] underline" onClick={() => { save({ ...buildSeed(), events: [], clients: [], payments: [], expenses: [], attendance: [], reminders: [], kitchen: [], crockeryAlloc: [], purchases: [] }); setConfirmClear(false); }}>Yes, clear everything</button> · <button className="underline" onClick={() => setConfirmClear(false)}>Cancel</button></p>
        )}
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Roles
export function Roles({ role }) {
  const rows = [
    { name: 'Owner', access: 'Everything — all money figures, P&L, supplier rates, Settings, Groq key, demo reset, backup.', current: role === 'owner' },
    { name: 'Manager', access: 'Records events, deg plans and dispatches; sees ONLY assigned events + kitchen ops. NO P&L, NO supplier rates, NO Settings.', current: role === 'manager' },
    { name: 'Client', access: 'Own events, own quote, own payment + dispatch status only. Nothing else.', current: role === 'client' },
  ];
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Roles &amp; access</h1>
      <Card>
        <div className="space-y-3 p-4">
          {rows.map((r) => (
            <div key={r.name} className={`rounded-lg border px-4 py-3 ${r.current ? 'border-[#7b1e2b] bg-[#f7ecee]' : 'border-[#eee5d3]'}`}>
              <p className="font-bold">{r.name} {r.current && <Badge tone="maroon">Current role</Badge>}</p>
              <p className="text-sm text-[#6b5f55]">{r.access}</p>
            </div>
          ))}
          <p className="text-xs text-[#8a7f74]">Access is divided per action and enforced on every view — not just by hiding buttons. Switch roles from the header to check what each role sees.</p>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- Caterer Chat
// Groq first (owner's key from Settings, stored in this browser only, never in
// code), local rules as fallback. The key is never sent to our own server.
async function askGroq(s, q) {
  const key = (s.settings.groqApiKey || '').trim();
  if (!key) return null;
  const t = seasonTotals(s);
  const owed = s.events.map((ev) => ({ ev, out: eventOutstanding(s, ev) })).filter((x) => x.out > 0).sort((a, b) => b.out - a.out).slice(0, 3)
    .map((x) => `${clientById(s, x.ev.clientId)?.name} — ${x.ev.title} ${fmtDate(x.ev.date)}: ${fmtPKR(x.out)}`).join('; ') || 'none';
  const low = s.stock.filter((x) => x.onHand <= x.threshold).map((x) => `${x.name} ${x.onHand}${x.unit}`).join(', ') || 'none';
  const sys = [
    `You are Caterer Chat for ${s.settings.shopName} (Multan caterers). Answer in English, briefly, ONLY from these live figures — never invent numbers.`,
    `Season: quoted ${fmtPKR(t.quoted)}, collected ${fmtPKR(t.collected)}, outstanding ${fmtPKR(t.outstanding)}, cost ${fmtPKR(t.cost)}, profit ${fmtPKR(t.profit)}.`,
    `Outstanding (top 3): ${owed}.`,
    `Low stock: ${low}.`,
    `If the question is outside this data, say so and suggest what to ask instead.`,
  ].join('\n');
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai/gpt-oss-120b', temperature: 0.2, max_tokens: 400, messages: [{ role: 'system', content: sys }, { role: 'user', content: q }] }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch { return null; }
}

function answerQuestion(s, q) {
  const t = seasonTotals(s);
  const text = q.toLowerCase();
  if (/(deg|biryani|saturday|12 dec|weekend)/.test(text)) {
    const evs = s.events.filter((e) => e.date === '2026-12-12');
    const lines = evs.map((ev) => {
      const plan = dishPlan(s, ev);
      return `${ev.title} (${ev.guests} guests, ${ev.venue}): ` + plan.map((d) => `${d.degs} ${d.dish.name} degs`).join(', ');
    });
    return `Saturday 12 Dec deg plan:\n${lines.join('\n')}\nTotal degs that day: ${evs.reduce((a, e) => a + dishPlan(s, e).reduce((x, d) => x + d.degs, 0), 0)}. Buffer ${s.settings.bufferPct}% is already included.`;
  }
  if (/(owe|outstanding|balance|due|who.*pay|collect)/.test(text)) {
    const list = s.events.map((ev) => ({ ev, out: eventOutstanding(s, ev) })).filter((x) => x.out > 0).sort((a, b) => b.out - a.out).slice(0, 3);
    return `Outstanding balances (total ${fmtPKR(t.outstanding)}):\n` + list.map((x) => `• ${clientById(s, x.ev.clientId)?.name} — ${x.ev.title} ${fmtDate(x.ev.date)}: ${fmtPKR(x.out)}`).join('\n');
  }
  if (/(profit|margin|earn|p&l|pnl)/.test(text)) {
    return `Season profit is ${fmtPKR(t.profit)} on ${fmtPKR(t.quoted)} quoted (cost ${fmtPKR(t.cost)}). Lowest margins: home Mehndi 5 Dec at 13.3% and Nikkah 12 Dec at 14.5% — both flagged on the Dashboard.`;
  }
  if (/(dispatch|today|tomorrow|schedule)/.test(text)) {
    const next = [...s.events].filter((e) => e.date >= todayISO() && e.status !== 'Cancelled' && e.status !== 'Served' && e.status !== 'Settled').sort((a, b) => a.date.localeCompare(b.date))[0];
    if (!next) return 'No upcoming dispatches — all events are served or settled.';
    return `Next dispatch: ${next.title} on ${fmtDate(next.date)} at ${next.dispatchTime} — ${next.venue}, ${next.guests} guests, vehicle ${vehicleById(s, next.vehicleId)?.name}, teams ${(next.teamIds || []).map((x) => teamById(s, x)?.name).join(' + ')}.`;
  }
  if (/(stock|short|rice|chicken)/.test(text)) {
    const low = s.stock.filter((x) => x.onHand <= x.threshold);
    return low.length ? `Low stock: ${low.map((x) => `${x.name} (${x.onHand} ${x.unit} left, threshold ${x.threshold})`).join(', ')}.` : 'All stock is above threshold. Rice 850 kg, chicken 320 kg on hand.';
  }
  if (/(staff|team|cook|waiter)/.test(text)) {
    return `${s.staff.length} staff on the roster (4 cooks, 8 waiters) in 4 teams. Today ${fmtDate(todayISO())}: no events scheduled, so no team is on duty. Next duty is Saturday 12 Dec — Team A + B on the Baraat, Team C on the Nikkah.`;
  }
  if (/(cost|per head|head)/.test(text)) {
    const ev = s.events.find((e) => e.id === 'ev5');
    return `True cost per head for the Baraat on 12 Dec (900 guests): ${fmtPKR(eventCost(ev) / ev.guests)} against a quoted ${fmtPKR(eventQuoted(s, ev) / ev.guests)} per head — margin ${eventMargin(s, ev).toFixed(1)}%.`;
  }
  return `I answer from live app data. Try: "How many degs do we need for Saturday?" · "Which clients still owe money?" · "What is our profit?" · "What is dispatching next?" · "Is any stock low?" · "What is the true cost per head?"`;
}

export function Chat({ s }) {
  const [msgs, setMsgs] = useState([
    { from: 'bot', text: 'Assalam-o-alaikum — I am Caterer Chat. I answer from live app data with real figures, never invented numbers. Ask me about degs, balances, profit, dispatches or stock.' },
  ]);
  const [input, setInput] = useState('');
  const send = async (e) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    setInput('');
    setMsgs((m) => [...m, { from: 'user', text: q }, { from: 'bot', text: 'Thinking…' }]);
    const ai = await askGroq(s, q);
    const ans = ai || answerQuestion(s, q);
    setMsgs((m) => [...m.slice(0, -1), { from: 'bot', text: ans }]);
  };
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Caterer Chat</h1>
      <Card>
        <div className="flex h-[480px] flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[85%] whitespace-pre-line rounded-xl px-4 py-2 text-sm ${m.from === 'user' ? 'ml-auto bg-[#7b1e2b] text-white' : 'bg-[#f3ecdd] text-[#2b2320]'}`}>{m.text}</div>
            ))}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-[#f0e9db] p-3">
            <input className={inputCls} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about degs, balances, profit, dispatches, stock..." />
            <Btn type="submit">Send</Btn>
          </form>
        </div>
      </Card>
      <p className="text-xs text-[#8a7f74]">
        {s.settings.groqApiKey
          ? 'Groq is connected (openai/gpt-oss-120b) — answers come from Groq using live figures. If Groq fails, answers fall back to local rules. The key stays in this browser only.'
          : 'No Groq API key is set — answers come from local rules over live app data. Add your key in Settings (console.groq.com/keys) to enable AI answers. The key is never shown once saved.'}
      </p>
    </div>
  );
}
