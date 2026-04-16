'use client'

// app/(dashboard)/repair-orders/new/NewRepairOrderForm.tsx
// ─────────────────────────────────────────────────────────────────────────────
// All form interactivity lives here.
//
// Customer dropdown:  populated from props (fetched server-side on page load).
// Vehicle dropdown:   re-fetched from /api/vehicles?customer_id= whenever the
//                     customer selection changes. Resets when customer changes.
// ─────────────────────────────────────────────────────────────────────────────

import type { ReactNode } from 'react'
import { useState, useTransition, useEffect } from 'react'
import { useRouter }                           from 'next/navigation'
import Link                                    from 'next/link'
import { createRepairOrder }                   from '@/app/actions/createRepairOrder'
import { REPAIR_ORDER_STATUSES, STATUS_LABELS } from '@/lib/types'
import type { Customer, Vehicle, RepairOrderStatus } from '@/lib/types'

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  customers: Customer[]
  shopId:    string
}

// ─── Statuses shown at creation time ─────────────────────────────────────────

const CREATION_STATUSES: RepairOrderStatus[] = [
  'draft',
  'inspecting',
  'pending_approval',
  'approved',
  'in_progress',
]

// ─── Component ───────────────────────────────────────────────────────────────

export function NewRepairOrderForm({ customers, shopId }: Props) {
  const router = useRouter()

  // ── Dropdown state ──────────────────────────────────────────────────────
  const [customerId,       setCustomerId]       = useState('')
  const [vehicleId,        setVehicleId]        = useState('')
  const [vehicles,         setVehicles]         = useState<Vehicle[]>([])
  const [vehiclesLoading,  setVehiclesLoading]  = useState(false)

  useEffect(() => {
  if (customers.length === 1 && !customerId) {
    setCustomerId(customers[0].id)
  }
}, [customers, customerId])
  // ── Form fields ─────────────────────────────────────────────────────────
  const [title,     setTitle]     = useState('')
  const [status,    setStatus]    = useState<RepairOrderStatus>('draft')
  const [concern,   setConcern]   = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [estimate,  setEstimate]  = useState('')

  // ── Submission ──────────────────────────────────────────────────────────
  const [error,     setError]     = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // ── Fetch vehicles whenever customer changes ─────────────────────────────
  useEffect(() => {
    if (!customerId) {
      setVehicles([])
      setVehicleId('')
      return
    }

    let cancelled = false
    setVehiclesLoading(true)
    setVehicleId('')

    fetch(`/api/vehicles?customer_id=${customerId}`)
      .then(r => r.json())
      .then((data: Vehicle[]) => {
        if (cancelled) return
        setVehicles(data)
        // Auto-select if only one vehicle
        if (data.length === 1) setVehicleId(data[0].id)
      })
      .catch(() => {
        if (!cancelled) setVehicles([])
      })
      .finally(() => {
        if (!cancelled) setVehiclesLoading(false)
      })

    return () => { cancelled = true }
  }, [customerId])

  // ── Submit ───────────────────────────────────────────────────────────────
  function handleSubmit() {
    setError(null)

    if (!customerId)     return setError('Please select a customer.')
    if (!vehicleId)      return setError('Please select a vehicle.')
    if (!title.trim())   return setError('Title is required.')

    const parsedEstimate = estimate.trim() ? parseFloat(estimate) : null
    if (estimate.trim() && (isNaN(parsedEstimate!) || parsedEstimate! < 0)) {
      return setError('Estimate must be a valid positive number.')
    }

    startTransition(async () => {
      const result = await createRepairOrder({
        shop_id:     shopId,
        customer_id: customerId,
        vehicle_id:  vehicleId,
        status,
        title:       title.trim(),
        concern,
        diagnosis,
        estimate:    parsedEstimate,
      })

      if (!result.success) {
        setError(result.error)
        return
      }

      router.push(`/repair-orders/${result.id}`)
    })
  }

  // ── Vehicle dropdown label ───────────────────────────────────────────────
  function vehiclePlaceholder() {
    if (!customerId)      return 'Select a customer first'
    if (vehiclesLoading)  return 'Loading vehicles…'
    if (!vehicles.length) return 'No vehicles found for this customer'
    return 'Select a vehicle'
  }

  const vehicleDisabled = !customerId || vehiclesLoading || !vehicles.length || isPending

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="max-w-xl mx-auto px-4 py-6">

      {/* Header */}
      <div className="mb-6">
        <Link
          href="/repair-orders"
          className="inline-flex items-center gap-1.5 text-[13px] text-zinc-400 hover:text-zinc-600 mb-3 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Repair Orders
        </Link>
        <h1 className="text-xl font-bold text-zinc-900">New Repair Order</h1>
        <p className="text-[13px] text-zinc-400 mt-1">
          Fill in what you know now — diagnosis and notes can be added later.
        </p>
      </div>

      {/* ── Customer + Vehicle card ────────────────────────────────────────── */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden mb-4">
        <div className="px-5 py-3.5 border-b border-zinc-100">
          <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            Customer & Vehicle
          </span>
        </div>
        <div className="px-5 py-5 space-y-5">

          {/* Customer */}
          <Field label="Customer" required>
            {customers.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5">
                <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                <p className="text-[13px] text-amber-700">
                  No customers yet.{' '}
                  <Link href="/customers/new" className="underline font-medium">
                    Add one first.
                  </Link>
                </p>
              </div>
            ) : (
              <select
                value={customerId}
                onChange={e => { setCustomerId(e.target.value); setError(null) }}
                disabled={isPending}
                className={selectClass(isPending)}
              >
                <option value="">Select a customer</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}{c.phone ? ` — ${c.phone}` : ''}
                  </option>
                ))}
              </select>
            )}
          </Field>

          {/* Vehicle */}
          <Field label="Vehicle" required>
            <div className="relative">
              <select
                value={vehicleId}
                onChange={e => { setVehicleId(e.target.value); setError(null) }}
                disabled={vehicleDisabled || isPending}
                className={selectClass(vehicleDisabled || isPending)}
              >
                <option value="">{vehiclePlaceholder()}</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>
                    {[v.year, v.make, v.model].filter(Boolean).join(' ')}
                    {v.license_plate ? ` (${v.license_plate})` : ''}
                  </option>
                ))}
              </select>
              {vehiclesLoading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Spinner className="text-zinc-400" />
                </div>
              )}
            </div>
            {customerId && !vehiclesLoading && vehicles.length === 0 && (
              <p className="mt-1.5 text-[12px] text-zinc-400">
                No vehicles for this customer.{' '}
                <Link href={`/customers/${customerId}`} className="underline text-blue-500">
                  Add a vehicle first.
                </Link>
              </p>
            )}
          </Field>

        </div>
      </div>

      {/* ── Job details card ───────────────────────────────────────────────── */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-100">
          <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            Job Details
          </span>
        </div>
        <div className="px-5 py-5 space-y-5">

          <Field label="Title" required>
            <input
              type="text"
              value={title}
              onChange={e => { setTitle(e.target.value); setError(null) }}
              placeholder="e.g. Front Right CV Axle Replacement"
              disabled={isPending}
              className={inputClass(isPending)}
            />
          </Field>

          <Field label="Status">
            <select
              value={status}
              onChange={e => setStatus(e.target.value as RepairOrderStatus)}
              disabled={isPending}
              className={selectClass(isPending)}
            >
              {CREATION_STATUSES.map(s => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </Field>

          <Field label="Customer Concern">
            <textarea
              value={concern}
              onChange={e => setConcern(e.target.value)}
              rows={3}
              placeholder="What is the customer reporting? e.g. Clicking noise from front right when turning."
              disabled={isPending}
              className={`${inputClass(isPending)} resize-none`}
            />
          </Field>

          <Field label="Diagnosis">
            <textarea
              value={diagnosis}
              onChange={e => setDiagnosis(e.target.value)}
              rows={3}
              placeholder="What did you find? e.g. CV axle boot torn, joint worn beyond spec."
              disabled={isPending}
              className={`${inputClass(isPending)} resize-none`}
            />
          </Field>

          <Field label="Estimate ($)">
            <input
              type="number"
              min="0"
              step="0.01"
              value={estimate}
              onChange={e => setEstimate(e.target.value)}
              placeholder="0.00"
              disabled={isPending}
              className={`${inputClass(isPending)} w-40`}
            />
          </Field>

        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
          <svg className="w-4 h-4 text-red-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <p className="text-[13px] text-red-700">{error}</p>
        </div>
      )}

      {/* Actions */}
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isPending || customers.length === 0}
          className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white text-[13px] font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          {isPending ? <><Spinner className="text-white" /> Creating…</> : 'Create Repair Order'}
        </button>
        <Link
          href="/repair-orders"
          className="text-[13px] text-zinc-500 hover:text-zinc-700 font-medium transition-colors"
        >
          Cancel
        </Link>
      </div>

    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Field({
  label,
  required,
  children,
}: {
  label:     string
  required?: boolean
  children: ReactNode
}) {
  return (
    <div>
      <label className="block text-[12px] font-semibold text-zinc-600 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}

function Spinner({ className = '' }: { className?: string }) {
  return (
    <svg className={`w-3.5 h-3.5 animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 12 0 12h0a8 8 0 018 8h-4z" />
    </svg>
  )
}

// ─── Style helpers ────────────────────────────────────────────────────────────

function inputClass(disabled: boolean) {
  return [
    'w-full text-[14px] text-zinc-800',
    'border border-zinc-300 rounded-lg px-3.5 py-2.5',
    'placeholder:text-zinc-400',
    'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
    'transition-shadow',
    disabled ? 'opacity-50 cursor-not-allowed bg-zinc-50' : 'bg-white',
  ].join(' ')
}

function selectClass(disabled: boolean) {
  return [
    'w-full text-[14px] text-zinc-800',
    'border border-zinc-300 rounded-lg px-3.5 py-2.5',
    'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
    'transition-shadow',
    disabled ? 'opacity-50 cursor-not-allowed bg-zinc-50' : 'bg-white',
  ].join(' ')
}
