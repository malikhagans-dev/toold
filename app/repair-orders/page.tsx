// app/(dashboard)/repair-orders/page.tsx
// Server Component — fetches all repair orders and renders the list.
// No client JS needed on this page.

import Link                  from 'next/link'
import { getRepairOrders }   from '@/lib/services/repairOrders'
import { StatusBadge }       from '@/components/ui/StatusBadge'
import type { RepairOrder, RepairOrderStatus } from '@/lib/types'

// TODO: REPLACE with session shop_id when auth is wired
const TEMP_SHOP_ID = 'fc397ebb-13f5-4731-b03b-0bc7dd0d9fcb'

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function RepairOrdersPage() {
  const repairOrders = await getRepairOrders(TEMP_SHOP_ID)

  const open   = repairOrders.filter(ro => !['completed', 'invoiced', 'paid'].includes(ro.status))
  const closed = repairOrders.filter(ro =>  ['completed', 'invoiced', 'paid'].includes(ro.status))

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Repair Orders</h1>
          <p className="text-[13px] text-zinc-400 mt-0.5">
            {repairOrders.length === 0
              ? 'No repair orders yet.'
              : `${open.length} open · ${closed.length} closed`}
          </p>
        </div>
        <Link
          href="/repair-orders/new"
          className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New RO
        </Link>
      </div>

      {/* ── Empty state ─────────────────────────────────────────────────── */}
      {repairOrders.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-xl border-2 border-dashed border-zinc-200">
          <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-[14px] font-semibold text-zinc-600">No repair orders yet</p>
            <p className="text-[13px] text-zinc-400 mt-0.5">Create your first job to get started.</p>
          </div>
          <Link
            href="/repair-orders/new"
            className="mt-1 inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            Create Repair Order
          </Link>
        </div>
      )}

      {/* ── Open jobs ───────────────────────────────────────────────────── */}
      {open.length > 0 && (
        <ROGroup title="Open" orders={open} />
      )}

      {/* ── Closed jobs ─────────────────────────────────────────────────── */}
      {closed.length > 0 && (
        <ROGroup title="Closed" orders={closed} muted />
      )}

    </div>
  )
}

// ─── ROGroup ──────────────────────────────────────────────────────────────────

function ROGroup({
  title,
  orders,
  muted = false,
}: {
  title:   string
  orders:  RepairOrder[]
  muted?:  boolean
}) {
  return (
    <div>
      <p className={`text-[11px] font-semibold tracking-widest uppercase mb-2 ${muted ? 'text-zinc-400' : 'text-zinc-500'}`}>
        {title} · {orders.length}
      </p>
      <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden divide-y divide-zinc-100">
        {orders.map(ro => (
          <RORow key={ro.id} ro={ro} />
        ))}
      </div>
    </div>
  )
}

// ─── RORow ────────────────────────────────────────────────────────────────────

function RORow({ ro }: { ro: RepairOrder }) {
  const vehicleLabel = [ro.vehicle?.year, ro.vehicle?.make, ro.vehicle?.model]
    .filter(Boolean)
    .join(' ')

  return (
    <Link
      href={`/repair-orders/${ro.id}`}
      className="flex items-center gap-4 px-5 py-4 hover:bg-zinc-50 transition-colors group"
    >
      {/* Main info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-[14px] font-semibold text-zinc-900 truncate group-hover:text-blue-600 transition-colors">
            {ro.title ?? `RO #${ro.id.slice(0, 8).toUpperCase()}`}
          </span>
          <StatusBadge status={ro.status as RepairOrderStatus} />
        </div>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          {ro.customer?.name && (
            <span className="text-[12px] text-zinc-500">{ro.customer.name}</span>
          )}
          {ro.customer?.name && vehicleLabel && (
            <span className="text-zinc-300 text-[12px]">·</span>
          )}
          {vehicleLabel && (
            <span className="text-[12px] text-zinc-400">{vehicleLabel}</span>
          )}
        </div>
      </div>

      {/* Right side — estimate + date */}
      <div className="text-right shrink-0">
        {ro.estimate != null && (
          <p className="text-[13px] font-semibold text-zinc-700">
            {formatCurrency(ro.estimate)}
          </p>
        )}
        <p className="text-[11px] text-zinc-400 mt-0.5">
          {formatDate(ro.created_at)}
        </p>
      </div>

      {/* Chevron */}
      <svg className="w-4 h-4 text-zinc-300 group-hover:text-zinc-400 shrink-0 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  )
}

// ─── Utils ────────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric',
  }).format(new Date(iso))
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  }).format(amount)
}
