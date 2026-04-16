'use client'

// app/(dashboard)/customers/new/page.tsx

import { useState, useTransition } from 'react'
import { useRouter }               from 'next/navigation'
import Link                        from 'next/link'
import { createCustomer }          from '@/app/actions/createCustomer'

// TODO: REPLACE with session shop_id when auth is wired
const TEMP_SHOP_ID = 'fc397ebb-13f5-4731-b03b-0bc7dd0d9fcb'

export default function NewCustomerPage() {
  const router = useRouter()

  const [name,  setName]  = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit() {
    setError(null)
    if (!name.trim()) {
      setError('Name is required.')
      return
    }

    startTransition(async () => {
      const result = await createCustomer({
        shop_id: TEMP_SHOP_ID,
        name, phone, email, notes,
      })

      if (!result.success) {
        setError(result.error)
        return
      }

      router.push(`/customers/${result.id}`)
    })
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6">

      {/* Header */}
      <div className="mb-6">
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 text-[13px] text-zinc-400 hover:text-zinc-600 mb-3 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Customers
        </Link>
        <h1 className="text-xl font-bold text-zinc-900">New Customer</h1>
        <p className="text-[13px] text-zinc-400 mt-1">
          Add a customer to attach to repair orders.
        </p>
      </div>

      {/* Form card */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-100">
          <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            Customer Details
          </span>
        </div>
        <div className="px-5 py-5 space-y-5">

          <Field label="Name" required>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError(null) }}
              placeholder="e.g. John Martinez"
              disabled={isPending}
              autoFocus
              className={inputCls(isPending)}
            />
          </Field>

          <Field label="Phone">
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="(443) 555-0182"
              disabled={isPending}
              className={inputCls(isPending)}
            />
          </Field>

          <Field label="Email">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="john@email.com"
              disabled={isPending}
              className={inputCls(isPending)}
            />
          </Field>

          <Field label="Notes">
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              placeholder="Anything worth remembering about this customer..."
              disabled={isPending}
              className={`${inputCls(isPending)} resize-none`}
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
          disabled={isPending}
          className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white text-[13px] font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          {isPending
            ? <><Spinner /> Saving…</>
            : 'Save Customer'
          }
        </button>
        <Link
          href="/customers"
          className="text-[13px] text-zinc-500 hover:text-zinc-700 font-medium transition-colors"
        >
          Cancel
        </Link>
      </div>

    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Field({ label, required, children }: {
  label: string; required?: boolean; children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-[12px] font-semibold text-zinc-600 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}

function Spinner() {
  return (
    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 12 0 12h0a8 8 0 018 8h-4z" />
    </svg>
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
