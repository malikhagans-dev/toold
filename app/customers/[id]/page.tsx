// app/(dashboard)/customers/[id]/page.tsx
// Server Component — fetches customer, their vehicles, and their RO history.

import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getCustomer,
  getVehiclesByCustomer,
  getRepairOrdersByCustomer,
} from '@/lib/services/customers'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { RepairOrderStatus, Vehicle } from '@/lib/types'

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [customer, vehicles, repairOrders] = await Promise.all([
    getCustomer(id),
    getVehiclesByCustomer(id),
    getRepairOrdersByCustomer(id),
  ])

  if (!customer) notFound()

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div>
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 text-[13px] text-zinc-400 hover:text-zinc-600 mb-3 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Customers
        </Link>
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold text-zinc-900">{customer.name}</h1>
          <Link
            href={`/repair-orders/new`}
            className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-[13px] font-semibold px-3.5 py-2 rounded-lg transition-colors shrink-0"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            New RO
          </Link>
        </div>
        <p className="text-[13px] text-zinc-400 mt-1">
          Customer since {formatDate(customer.created_at)}
        </p>
      </div>

      {/* ── Contact info ────────────────────────────────────────────────── */}
      <section className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-100">
          <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            Contact
          </span>
        </div>
        <div className="px-5 py-4 space-y-3">
          <ContactRow
            icon={<PhoneIcon />}
            value={customer.phone}
            href={customer.phone ? `tel:${customer.phone}` : undefined}
            empty="No phone on file"
          />
          <ContactRow
            icon={<EmailIcon />}
            value={customer.email}
            href={customer.email ? `mailto:${customer.email}` : undefined}
            empty="No email on file"
          />
          {customer.notes && (
            <div className="pt-1 border-t border-zinc-100">
              <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase mb-1">Notes</p>
              <p className="text-[13px] text-zinc-600 leading-relaxed whitespace-pre-wrap">
                {customer.notes}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── Vehicles ────────────────────────────────────────────────────── */}
      <section className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-100">
          <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            Vehicles
          </span>
          {/* TODO: link to add vehicle page when built */}
        </div>
        {vehicles.length === 0 ? (
          <div className="px-5 py-6 text-center">
            <p className="text-[13px] text-zinc-400">No vehicles on file.</p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {vehicles.map(v => (
              <VehicleRow key={v.id} vehicle={v} />
            ))}
          </ul>
        )}
      </section>

      {/* ── Repair order history ─────────────────────────────────────────── */}
      <section className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-100">
          <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            Repair History · {repairOrders.length}
          </span>
        </div>
        {repairOrders.length === 0 ? (
          <div className="px-5 py-6 text-center">
            <p className="text-[13px] text-zinc-400">No repair orders yet.</p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {repairOrders.map(ro => {
              const vehicleLabel = [ro.vehicle?.year, ro.vehicle?.make, ro.vehicle?.model]
                .filter(Boolean).join(' ')
              return (
                <li key={ro.id}>
                  <Link
                    href={`/repair-orders/${ro.id}`}
                    className="flex items-center gap-4 px-5 py-3.5 hover:bg-zinc-50 transition-colors group"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-semibold text-zinc-800 group-hover:text-blue-600 transition-colors truncate">
                          {ro.title ?? `RO #${ro.id.slice(0, 8).toUpperCase()}`}
                        </span>
                        <StatusBadge status={ro.status as RepairOrderStatus} />
                      </div>
                      {vehicleLabel && (
                        <p className="text-[12px] text-zinc-400 mt-0.5">{vehicleLabel}</p>
                      )}
                    </div>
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
                    <svg className="w-4 h-4 text-zinc-300 group-hover:text-zinc-400 shrink-0 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ContactRow({ icon, value, href, empty }: {
  icon:   React.ReactNode
  value:  string | null | undefined
  href?:  string
  empty:  string
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-zinc-400 shrink-0">{icon}</span>
      {value && href ? (
        <a href={href} className="text-[13px] text-blue-600 hover:underline">
          {value}
        </a>
      ) : (
        <span className="text-[13px] text-zinc-400">{value ?? empty}</span>
      )}
    </div>
  )
}

function VehicleRow({ vehicle: v }: { vehicle: Vehicle }) {
  const label = [v.year, v.make, v.model].filter(Boolean).join(' ')
  return (
    <li className="flex items-center gap-4 px-5 py-3.5">
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-zinc-800">{label || 'Unknown vehicle'}</p>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          {v.color && <span className="text-[12px] text-zinc-400">{v.color}</span>}
          {v.color && v.license_plate && <span className="text-zinc-300 text-[12px]">·</span>}
          {v.license_plate && <span className="text-[12px] text-zinc-400">{v.license_plate}</span>}
          {v.vin && (
            <>
              <span className="text-zinc-300 text-[12px]">·</span>
              <span className="text-[11px] text-zinc-400 font-mono">{v.vin}</span>
            </>
          )}
        </div>
      </div>
    </li>
  )
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function PhoneIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.338c0-1.15.742-2.17 1.854-2.5l1.59-.454a1.5 1.5 0 011.75.88l.813 2.034a1.5 1.5 0 01-.387 1.705l-.828.742a13.461 13.461 0 005.662 5.662l.742-.828a1.5 1.5 0 011.705-.387l2.034.813a1.5 1.5 0 01.88 1.75l-.455 1.59A2.25 2.25 0 0117.662 21.75C9.12 21.75 2.25 14.88 2.25 6.338z" />
    </svg>
  )
}

function EmailIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  )
}

// ─── Utils ────────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date(iso))
}

function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  }).format(n)
}
