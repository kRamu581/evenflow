import React from 'react';
import { EventInventory } from '../types';
import { Users } from 'lucide-react';

interface AvailabilityBadgeProps {
  inventory?: Partial<EventInventory>;
  detailed?: boolean;
}

export const AvailabilityBadge: React.FC<AvailabilityBadgeProps> = ({
  inventory,
  detailed = false,
}) => {
  const cap = inventory?.capacity ?? 0;
  const avail = inventory?.availableSeats ?? 0;
  const held = inventory?.heldSeats ?? 0;
  const booked = inventory?.bookedSeats ?? 0;
  const isSoldOut = avail === 0;

  if (!detailed) {
    if (isSoldOut) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-rose-700 shadow-sm backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
          Sold Out
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        {avail} / {cap} seats left
      </span>
    );
  }

  // Detailed breakdown view
  return (
    <div className="space-y-4 rounded-3xl border border-ink/10 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink/50">
            <Users className="h-3.5 w-3.5 text-ink/35" />
            Real-Time Inventory Status
          </span>
        </div>
        {isSoldOut ? (
          <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
            Sold Out
          </span>
        ) : (
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            Active Availability
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        <div className="rounded-2xl border border-ink/10 bg-cream-50 p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40">
            Total
          </div>
          <div className="mt-1 font-display text-3xl text-ink">{cap}</div>
        </div>
        <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700/70">
            Available
          </div>
          <div className="mt-1 font-display text-3xl text-emerald-600">{avail}</div>
        </div>
        <div className="rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700/70">
            Held
          </div>
          <div className="mt-1 font-display text-3xl text-amber-600">{held}</div>
        </div>
        <div className="rounded-2xl border border-ink/10 bg-cream-100/70 p-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/50">
            Booked
          </div>
          <div className="mt-1 font-display text-3xl text-ink">{booked}</div>
        </div>
      </div>

      {/* Capacity bar */}
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-cream-200">
        <div
          title={`Booked: ${booked}`}
          className="h-full bg-ink transition-all duration-300"
          style={{ width: `${cap > 0 ? (booked / cap) * 100 : 0}%` }}
        />
        <div
          title={`Held: ${held}`}
          className="h-full bg-amber-400 transition-all duration-300"
          style={{ width: `${cap > 0 ? (held / cap) * 100 : 0}%` }}
        />
        <div
          title={`Available: ${avail}`}
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${cap > 0 ? (avail / cap) * 100 : 0}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-3 text-[11px] text-ink/50">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Held (TTL)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-ink" /> Booked
          </span>
        </div>
        <span className="font-mono text-[11px]">
          Invariant:{' '}
          <strong className={cap === avail + held + booked ? 'text-emerald-600' : 'text-rose-600'}>
            {cap === avail + held + booked ? '✓ OK' : '✗ Broken'}
          </strong>
        </span>
      </div>
    </div>
  );
};
