'use client'

import { use, useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createVehicle } from '@/app/actions/createVehicle'

// TODO: REPLACE with session shop_id when auth is wired
const TEMP_SHOP_ID = 'fc397ebb-13f5-4731-b03b-0bc7dd0d9fcb'

export default function NewVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const { id: customerId } = use(params)

  const [year, setYear] = useState('')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [licensePlate, setLicensePlate] = useState('')
  const [color, setColor] = useState('')
  const [vin, setVin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit() {
    setError(null)

    if (!make.trim()) {
      setError('Make is required.')
      return
    }

    if (!model.trim()) {
      setError('Model is required.')
      return
    }

    const parsedYear = year.trim() ? parseInt(year, 10) : null
    if (year.trim() && (isNaN(parsedYear!) || parsedYear! < 1900 || parsedYear! > 2100)) {
      setError('Year must be a valid 4-digit year.')
      return
    }

    startTransition(async () => {
      const result = await createVehicle({
        shop_id: TEMP_SHOP_ID,
        customer_id: customerId,
        year: parsedYear,
        make,
        model,
        license_plate: licensePlate,
        color,
        vin,
      })

      if (!result.success) {
        setError(result.error)
        return
      }

      router.push(`/customers/${customerId}`)
    })
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <div className="mb-6">
        <Link
          href={`/customers/${customerId}`}
          className="inline-flex items-center gap-1.5 text-[13px] text-zinc-400 hover:text-zinc-600 mb-3 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Customer
        </Link>

        <h1 className="text-xl font-bold text-zinc-900">Add Vehicle</h1>
        <p className="text-[13px] text-zinc-400 mt-1">
          Add a vehicle for this customer.
        </p>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-100">
          <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            Vehicle Details
          </span>
        </div>

        <div className="px-5 py-5 space-y-5">
          <Field label="Year">
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2020"
              disabled={isPending}
              className={inputCls(isPending)}
            />
          </Field>

          <Field label="Make" required>
            <input
              type="text"
              value={make}
              onChange={(e) => setMake(e.target.value)}
              placeholder="Lincoln"
              disabled={isPending}
              className={inputCls(isPending)}
            />
          </Field>

          <Field label="Model" required>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Aviator"
              disabled={isPending}
              className={inputCls(isPending)}
            />
          </Field>

          <Field label="License Plate">
            <input
              type="text"
              value={licensePlate}
              onChange={(e) => setLicensePlate(e.target.value)}
              placeholder="TEST123"
              disabled={isPending}
              className={inputCls(isPending)}
            />
          </Field>

          <Field label="Color">
            <input
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="Black"
              disabled={isPending}
              className={inputCls(isPending)}
            />
          </Field>

          <Field label="VIN">
            <input
              type="text"
              value={vin}
              onChange={(e) => setVin(e.target.value)}
              placeholder="Optional VIN"
              disabled={isPending}
              className={inputCls(isPending)}
            />
          </Field>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
          <svg className="w-4 h-4 text-red-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <p className="text-[13px] text-red-700">{error}</p>
        </div>
      )}

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isPending}
          className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white text-[13px] font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          {isPending ? 'Saving…' : 'Save Vehicle'}
        </button>

        <Link
          href={`/customers/${customerId}`}
          className="text-[13px] text-zinc-500 hover:text-zinc-700 font-medium transition-colors"
        >
          Cancel
        </Link>
      </div>
    </div>
  )
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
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

function inputCls(disabled: boolean) {
  return [
    'w-full text-[14px] text-zinc-800 bg-white',
    'border border-zinc-300 rounded-lg px-3.5 py-2.5',
    'placeholder:text-zinc-400',
    'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
    'transition-shadow',
    disabled ? 'opacity-50 cursor-not-allowed bg-zinc-50' : '',
  ].join(' ')
}