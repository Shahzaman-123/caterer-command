// Caterer Command — app shell: sidebar nav, role switcher, view routing,
// client-only view, footer "Har deg, waqt par."
import React, { useState } from 'react';
import { loadStore, saveStore, fmtPKR, fmtDate, clientById, eventById, menuById, vehicleById, teamById, eventQuoted, eventCollected, eventOutstanding, clientTotals } from './lib/data.js';
import { Dashboard, Events, Clients, Menus, DegPlanner, Kitchen, SameDay, Vehicles } from './views/ops.jsx';
import { Staff, Payments, Ledger, Overdue, Stock, Suppliers, Crockery, PnL, Expenses, Reminders, Reports } from './views/money.jsx';
import { Settings, Roles, Chat } from './views/admin.jsx';
import { Card, Badge, statusTone } from './components/ui.jsx';

const NAV = [
  { section: 'Operations' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'events', label: 'Events' },
  { id: 'clients', label: 'Clients' },
  { id: 'menus', label: 'Menus & Dishes' },
  { id: 'degs', label: 'Deg Planner' },
  { id: 'kitchen', label: 'Kitchen Board' },
  { id: 'sameday', label: 'Same-day Board' },
  { id: 'vehicles', label: 'Vehicles' },
  { section: 'Money' },
  { id: 'staff', label: 'Staff & Attendance' },
  { id: 'payments', label: 'Payments' },
  { id: 'ledger', label: 'Client Ledger' },
  { id: 'overdue', label: 'Overdue & Defaulters' },
  { id: 'stock', label: 'Stock & Pantry' },
  { id: 'suppliers', label: 'Suppliers' },
  { id: 'crockery', label: 'Crockery' },
  { id: 'pnl', label: 'Money & P&L' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'reminders', label: 'Reminders' },
  { id: 'reports', label: 'Reports' },
  { section: 'Admin' },
  { id: 'settings', label: 'Settings' },
  { id: 'roles', label: 'Roles & Access' },
  { id: 'chat', label: 'Caterer Chat' },
];

// Manager: NO P&L, NO supplier rates, NO Settings (and no Reports — it contains a P&L summary).
const MANAGER_HIDDEN = new Set(['pnl', 'suppliers', 'settings', 'reports']);

function ClientView({ s, clientId }) {
  const c = clientById(s, clientId);
  const t = clientTotals(s, clientId);
  if (!c) return <p>Select a client.</p>;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">My bookings — {c.name}</h1>
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4"><p className="text-xs font-semibold uppercase text-[#8a7f74]">Quoted</p><p className="text-lg font-bold text-[#7b1e2b]">{fmtPKR(t.quoted)}</p></Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase text-[#8a7f74]">Paid</p><p className="text-lg font-bold text-[#1e6b2e]">{fmtPKR(t.collected)}</p></Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase text-[#8a7f74]">Balance due</p><p className="text-lg font-bold text-[#9b1c1c]">{fmtPKR(t.outstanding)}</p></Card>
      </div>
      <Card>
        <div className="space-y-3 p-4">
          {t.events.map((ev) => (
            <div key={ev.id} className="rounded-lg border border-[#eee5d3] bg-[#fdfaf3] px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">{ev.title} — {fmtDate(ev.date)} · {ev.venue}</p>
                <Badge tone={statusTone(ev.status)}>{ev.status}</Badge>
              </div>
              <p className="text-sm text-[#6b5f55]">{ev.guests} guests · {menuById(s, ev.menuId)?.name} menu · dispatch {ev.dispatchTime} · vehicle {vehicleById(s, ev.vehicleId)?.name}</p>
              <p className="text-sm">Quote {fmtPKR(eventQuoted(s, ev))} · Paid {fmtPKR(eventCollected(s, ev))} · Balance {fmtPKR(eventOutstanding(s, ev))}</p>
              <p className="text-xs text-[#8a7f74]">Payments: {s.payments.filter((p) => p.eventId === ev.id).map((p) => `${fmtDate(p.date)} ${fmtPKR(p.amount)} (${p.method})`).join(' · ') || 'None yet'}</p>
            </div>
          ))}
          {t.events.length === 0 && <p className="text-sm text-[#8a7f74]">No bookings yet.</p>}
        </div>
      </Card>
      <p className="text-xs text-[#8a7f74]">Client view shows only your own events, your quote, your payments and dispatch status.</p>
    </div>
  );
}

export default function App() {
  const [store, setStore] = useState(() => loadStore());
  const [view, setView] = useState('dashboard');
  const [role, setRole] = useState('owner');
  const [clientId, setClientId] = useState('cl1');

  const save = (next) => { saveStore(next); setStore({ ...next }); };
  const visibleNav = NAV.filter((n) => !n.id || !(role === 'manager' && MANAGER_HIDDEN.has(n.id)));
  const activeView = role === 'manager' && MANAGER_HIDDEN.has(view) ? 'dashboard' : view;

  const renderView = () => {
    if (role === 'client') return <ClientView s={store} clientId={clientId} />;
    const props = { s: store, save, role, go: setView };
    switch (activeView) {
      case 'dashboard': return <Dashboard {...props} />;
      case 'events': return <Events {...props} />;
      case 'clients': return <Clients {...props} />;
      case 'menus': return <Menus {...props} />;
      case 'degs': return <DegPlanner {...props} />;
      case 'kitchen': return <Kitchen {...props} />;
      case 'sameday': return <SameDay {...props} />;
      case 'vehicles': return <Vehicles {...props} />;
      case 'staff': return <Staff {...props} />;
      case 'payments': return <Payments {...props} />;
      case 'ledger': return <Ledger {...props} />;
      case 'overdue': return <Overdue {...props} />;
      case 'stock': return <Stock {...props} />;
      case 'suppliers': return <Suppliers {...props} />;
      case 'crockery': return <Crockery {...props} />;
      case 'pnl': return <PnL {...props} />;
      case 'expenses': return <Expenses {...props} />;
      case 'reminders': return <Reminders {...props} />;
      case 'reports': return <Reports {...props} />;
      case 'settings': return <Settings {...props} />;
      case 'roles': return <Roles {...props} />;
      case 'chat': return <Chat {...props} />;
      default: return <Dashboard {...props} />;
    }
  };

  return (
    <div className="no-print flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b border-[#e8dfcf] bg-[#5e1420] text-white lg:min-h-screen lg:w-60 lg:border-b-0">
        <div className="px-4 py-4">
          <h1 className="text-lg font-bold leading-tight">Caterer Command</h1>
          <p className="text-xs text-[#e8c9c9]">{store.settings.shopName}</p>
          <p className="mt-1 text-[11px] text-[#d8a7a7]">Deg costing · multi-venue delivery · staff</p>
        </div>
        {role !== 'client' && (
          <nav className="flex gap-1 overflow-x-auto px-2 pb-3 lg:flex-col lg:overflow-visible">
            {visibleNav.map((n) =>
              n.section ? (
                <p key={n.section} className="hidden px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-[#d8a7a7] lg:block">{n.section}</p>
              ) : (
                <button key={n.id} onClick={() => setView(n.id)}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-left text-sm font-semibold ${activeView === n.id ? 'bg-[#7b1e2b] text-white' : 'text-[#f3d9d9] hover:bg-[#7b1e2b]/60'}`}>
                  {n.label}
                </button>
              )
            )}
          </nav>
        )}
      </aside>

      {/* Main */}
      <main className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8dfcf] bg-white px-4 py-3">
          <p className="text-sm text-[#6b5f55]">
            Season: <b className="text-[#2b2320]">Dec 2026</b> · {store.events.length} events · {store.clients.filter((c) => !c.archived).length} clients · {store.staff.length} staff
          </p>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-[#6b5f55]">Role:</span>
            <select className="rounded-lg border border-[#ddd3c0] px-2 py-1.5 font-semibold" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="owner">Owner</option>
              <option value="manager">Manager</option>
              <option value="client">Client view</option>
            </select>
            {role === 'client' && (
              <select className="rounded-lg border border-[#ddd3c0] px-2 py-1.5" value={clientId} onChange={(e) => setClientId(e.target.value)}>
                {store.clients.filter((c) => !c.archived).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
          </div>
        </header>
        <div className="mx-auto max-w-6xl p-4">{renderView()}</div>
        <footer className="pb-6 pt-2 text-center text-xs text-[#b6ab9c]">Har deg, waqt par.</footer>
      </main>
    </div>
  );
}
