// app/(dashboard)/repair-orders/[id]/page.tsx
// NEXT STEP: Remove mock fallback once real data is fully tested

import { StatusBadge } from '@/components/ui/StatusBadge'
import { StatusUpdateForm } from '@/components/repair-orders/StatusUpdateForm'
import Link from 'next/link'
import { createServerClient } from '@/lib/supabase/server'
import { STATUS_LABELS, type RepairOrder, type StatusUpdate } from '@/lib/types'
import { FixSummaryForm } from '@/components/repair-orders/FixSummaryForm'

// TODO: REMOVE MOCK — delete these two lines when real data is available
import { MOCK_REPAIR_ORDER, MOCK_STATUS_UPDATES } from '@/lib/mock/repairOrderMock'

// ─── Data fetching ────────────────────────────────────────────────────────────

async function getRepairOrder(id: string): Promise<RepairOrder | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('repair_orders')
    .select(`
      *,
      customer:customers(*),
      vehicle:vehicles(*)
    `)
    .eq('id', id)
    .single()

  if (error || !data) return null
  return data as RepairOrder
}

async function getStatusUpdates(repairOrderId: string): Promise<StatusUpdate[]> {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('status_updates')
    .select('*')
    .eq('repair_order_id', repairOrderId)
    .order('created_at', { ascending: false })
  return data ?? []
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function RepairOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const realRo = await getRepairOrder(id)
  const realStatusUpdates = realRo ? await getStatusUpdates(id) : []

  const usingMock = !realRo
  const ro = realRo ?? MOCK_REPAIR_ORDER
  const statusUpdates = usingMock ? MOCK_STATUS_UPDATES : realStatusUpdates

  const vehicleLabel = [ro.vehicle?.year, ro.vehicle?.make, ro.vehicle?.model]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">

      {/* ── Mock banner — only visible when using fallback data ───────────── */}
      {/* TODO: REMOVE MOCK — delete this block when real data is available   */}
      {usingMock && (
        <div className="flex items-center gap-2.5 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2.5">
          <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <p className="text-[13px] text-amber-700 font-medium">
            Preview mode — showing mock data. No real repair order found for this ID.
          </p>
        </div>
      )}

      {/* ── Back + Header ─────────────────────────────────────────────────── */}
      <div>
        <Link
          href="/repair-orders"
          className="inline-flex items-center gap-1.5 text-[13px] text-zinc-400 hover:text-zinc-600 mb-3 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Repair Orders
        </Link>
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold text-zinc-900 leading-tight">
            {ro.title ?? `RO #${ro.id.slice(0, 8).toUpperCase()}`}
          </h1>
          <StatusBadge status={ro.status} />
        </div>
        <p className="text-[13px] text-zinc-400 mt-1">
          Opened {formatDate(ro.created_at)}
        </p>
      </div>

      {/* ── Customer + Vehicle bar ────────────────────────────────────────── */}
      <div className="flex items-center gap-4 rounded-xl bg-zinc-50 border border-zinc-200 px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">Customer</p>
          <p className="text-[14px] font-semibold text-zinc-800 mt-0.5">
            {ro.customer?.name ?? '—'}
          </p>
          {ro.customer?.phone && (
            <p className="text-[12px] text-zinc-400">{ro.customer.phone}</p>
          )}
        </div>
        <div className="w-px h-10 bg-zinc-200" />
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">Vehicle</p>
          <p className="text-[14px] font-semibold text-zinc-800 mt-0.5">
            {vehicleLabel || '—'}
          </p>
          {ro.vehicle?.license_plate && (
            <p className="text-[12px] text-zinc-400">{ro.vehicle.license_plate}</p>
          )}
        </div>
        {ro.mileage_in != null && (
          <>
            <div className="w-px h-10 bg-zinc-200" />
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">Mileage in</p>
              <p className="text-[14px] font-semibold text-zinc-800 mt-0.5">
                {ro.mileage_in.toLocaleString()}
              </p>
            </div>
          </>
        )}
      </div>

      {/* ── Job Details ───────────────────────────────────────────────────── */}
      <section className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-100">
          <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            Job Details
          </span>
        </div>
        <div className="px-5 py-4 space-y-4">
          <Field label="Customer Concern" value={ro.concern} />
          <Field label="Diagnosis"        value={ro.diagnosis} />
          <Field label="Notes"            value={ro.notes} />
          {ro.estimate != null && (
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase mb-1">
                Estimate
              </p>
              <p className="text-[14px] font-semibold text-zinc-800">
                {formatCurrency(ro.estimate)}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── Fix Summary ───────────────────────────────────────────────────── */}
      <FixSummaryForm
        repairOrder={{
          id:               ro.id,
          fix_summary:      ro.fix_summary,
          resolution_notes: ro.resolution_notes,
          fix_completed_at: ro.fix_completed_at,
        }}
      />

      {/* ── Status Timeline ───────────────────────────────────────────────── */}
<section className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
  <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-100">
    <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
      Timeline
    </span>
  </div>

  <div className="px-5 py-4">
    {statusUpdates.length === 0 ? (
      <p className="text-[13px] text-zinc-400">No updates yet.</p>
    ) : (
      <ol className="space-y-4">
        {statusUpdates.map((u, i) => (
          <li key={u.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                  i === 0 ? 'bg-zinc-700' : 'bg-zinc-300'
                }`}
              />
              {i < statusUpdates.length - 1 && (
                <div className="w-px flex-1 bg-zinc-100 mt-1.5" />
              )}
            </div>

            <div className="pb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[13px] font-semibold text-zinc-800">
                  {STATUS_LABELS[u.status] ?? u.status}
                </span>

                <span className="text-[11px] text-zinc-400">
                  {formatDateTime(u.created_at)}
                </span>

                {u.notify_customer && (
                  <span className="text-[11px] text-blue-500 font-medium">
                    · customer notified
                  </span>
                )}
              </div>

              {u.message && (
                <p className="text-[13px] text-zinc-500 mt-0.5 leading-relaxed">
                  {u.message}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    )}
  </div>

  <div className="px-5 pb-5 border-t border-zinc-100">
    <StatusUpdateForm
      repairOrderId={ro.id}
      currentStatus={ro.status}
    />
  </div>
</section>

    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  draft:            'bg-zinc-100 text-zinc-500',
  inspecting:       'bg-yellow-50 text-yellow-700 border border-yellow-200',
  pending_approval: 'bg-orange-50 text-orange-700 border border-orange-200',
  approved:         'bg-blue-50 text-blue-700 border border-blue-200',
  in_progress:      'bg-blue-50 text-blue-700 border border-blue-200',
  completed:        'bg-emerald-50 text-emerald-700 border border-emerald-200',
  invoiced:         'bg-purple-50 text-purple-700 border border-purple-200',
  paid:             'bg-emerald-100 text-emerald-800 border border-emerald-300',
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`
      inline-flex items-center px-2.5 py-1 rounded-full
      text-[12px] font-semibold whitespace-nowrap shrink-0
      ${STATUS_COLORS[status] ?? 'bg-zinc-100 text-zinc-500'}
    `}>
      {STATUS_LABELS[status as keyof typeof STATUS_LABELS] ?? status}
    </span>
  )
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div>
      <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase mb-1">
        {label}
      </p>
      <p className="text-[14px] text-zinc-800 leading-relaxed whitespace-pre-wrap">
        {value}
      </p>
    </div>
  )
}

// ─── Utils ────────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date(iso))
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(new Date(iso))
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD',
  }).format(amount)
}
