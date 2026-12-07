// Small UI primitives — no external component library.
import React from 'react';

export const Card = ({ className = '', children }) => (
  <div className={`rounded-xl border border-[#e8dfcf] bg-white shadow-sm ${className}`}>{children}</div>
);

export const CardHead = ({ title, sub, right }) => (
  <div className="flex items-start justify-between gap-3 border-b border-[#f0e9db] px-4 py-3">
    <div>
      <h2 className="text-base font-bold text-[#2b2320]">{title}</h2>
      {sub && <p className="text-xs text-[#8a7f74]">{sub}</p>}
    </div>
    {right}
  </div>
);

export const Btn = ({ children, onClick, variant = 'primary', type = 'button', disabled, className = '' }) => {
  const styles = {
    primary: 'bg-[#7b1e2b] text-white hover:bg-[#5e1420] disabled:bg-[#c9a0a6]',
    outline: 'border border-[#7b1e2b] text-[#7b1e2b] hover:bg-[#f7ecee] disabled:opacity-50',
    ghost: 'text-[#7b1e2b] hover:bg-[#f7ecee] disabled:opacity-50',
    gold: 'bg-[#c9a227] text-white hover:bg-[#a88420] disabled:opacity-50',
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition disabled:cursor-not-allowed ${styles} ${className}`}>
      {children}
    </button>
  );
};

export const Badge = ({ children, tone = 'grey' }) => {
  const tones = {
    grey: 'bg-[#f0ece4] text-[#6b5f55]',
    green: 'bg-[#e3f2e4] text-[#1e6b2e]',
    red: 'bg-[#fbe3e3] text-[#9b1c1c]',
    amber: 'bg-[#fdf0d3] text-[#8a5a00]',
    maroon: 'bg-[#f7ecee] text-[#7b1e2b]',
    blue: 'bg-[#e3ecf7] text-[#1d4e89]',
  };
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${tones[tone] || tones.grey}`}>{children}</span>;
};

export const statusTone = (s) =>
  ({ Booked: 'blue', Cooking: 'amber', Dispatched: 'maroon', Served: 'green', Settled: 'green', Cancelled: 'red' }[s] || 'grey');

export const Field = ({ label, children, hint }) => (
  <label className="block">
    <span className="mb-1 block text-xs font-semibold text-[#6b5f55]">{label}</span>
    {children}
    {hint && <span className="mt-0.5 block text-[11px] text-[#a39a8f]">{hint}</span>}
  </label>
);

export const inputCls = 'w-full rounded-lg border border-[#ddd3c0] bg-white px-3 py-2 text-sm text-[#2b2320] outline-none focus:border-[#7b1e2b] focus:ring-1 focus:ring-[#7b1e2b]';

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4" onClick={onClose}>
      <div className={`my-8 w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} rounded-xl bg-white shadow-xl`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[#f0e9db] px-5 py-3">
          <h3 className="text-base font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-md px-2 py-1 text-lg leading-none text-[#8a7f74] hover:bg-[#f3ecdd]">×</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// Print wrapper: only content inside .print-area prints.
export const PrintArea = ({ children }) => <div className="print-area">{children}</div>;
