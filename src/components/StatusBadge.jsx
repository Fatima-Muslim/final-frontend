import React from 'react';

const STATUS_MAP = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-emerald-50 text-[#1E7A3E] border-emerald-200',
  Completed: 'bg-blue-50 text-[#1D5FA8] border-blue-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function StatusBadge({ status }) {
  const cls = STATUS_MAP[status] || STATUS_MAP.Pending;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}>
      {status}
    </span>
  );
}
