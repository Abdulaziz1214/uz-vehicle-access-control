import clsx from 'clsx';
import type { ScanHistoryItem } from '@/types';

export const RecentHistory = ({ items }: { items: ScanHistoryItem[] }) => (
  <div className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-panel backdrop-blur">
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-white/70">Recent scans</h2>
      <span className="text-xs text-white/50">{items.length} items</span>
    </div>
    <div className="space-y-2">
      {items.length === 0 && <p className="text-sm text-white/60">No confirmed plates yet.</p>}
      {items.map((item) => (
        <div
          key={`${item.plate}-${item.timestamp}`}
          className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/15 px-3 py-2 text-sm"
        >
          <div>
            <p className="font-display text-lg">{item.plate}</p>
            <p className="text-xs text-white/50">{new Date(item.timestamp).toLocaleTimeString()}</p>
          </div>
          <span
            className={clsx(
              'rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]',
              item.status === 'allowed' && 'bg-emerald-500/15 text-emerald-200',
              item.status === 'blocked' && 'bg-red-500/15 text-red-200',
              item.status === 'invalid' && 'bg-amber-400/15 text-amber-100'
            )}
          >
            {item.status}
          </span>
        </div>
      ))}
    </div>
  </div>
);
