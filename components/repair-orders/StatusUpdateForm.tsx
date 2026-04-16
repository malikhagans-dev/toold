'use client'

// components/repair-orders/StatusUpdateForm.tsx
// Inline form that posts a new status update and resets on success.
// Lives inside the Timeline card on the RO detail page.
// revalidatePath in the server action refreshes the Server Component above —
// the form just needs to reset itself after a successful submit.

import { useState, useTransition } from 'react'
import { createStatusUpdate }      from '@/app/actions/createStatusUpdate'
import { REPAIR_ORDER_STATUSES, STATUS_LABELS } from '@/lib/types'
import type { RepairOrderStatus }  from '@/lib/types'

interface StatusUpdateFormProps {
  repairOrderId:  string
  currentStatus:  RepairOrderStatus
}

export function StatusUpdateForm({
  repairOrderId,
  currentStatus,
}: StatusUpdateFormProps) {
  const [status,         setStatus]         = useState<RepairOrderStatus>(currentStatus)
  const [message,        setMessage]        = useState('')
  const [notifyCustomer, setNotifyCustomer] = useState(false)
  const [error,          setError]          = useState<string | null>(null)
  const [isPending,      startTransition]   = useTransition()

  function handleSubmit() {
    setError(null)

    startTransition(async () => {
      const result = await createStatusUpdate({
        repair_order_id: repairOrderId,
        status,
        message,
        notify_customer: notifyCustomer,
      })

      if (!result.success) {
        setError(result.error)
        return
      }

      // Reset form — page re-renders from revalidatePath with the new entry
      setMessage('')
      setNotifyCustomer(false)
      // Leave status set to the new value so it reflects current state
    })
  }

  return (
    <div className="border-t border-zinc-100 px-5 py-4 space-y-3">

      <p className="text-[11px] font-semibold tracking-widest text-zinc-400 uppercase">
        Add Status Update
      </p>

      {/* Status select */}
      <div className="flex items-center gap-3">
        <label className="text-[12px] font-medium text-zinc-600 w-16 shrink-0">
          Status
        </label>
        <select
          value={status}
          onChange={e => setStatus(e.target.value as RepairOrderStatus)}
          disabled={isPending}
          className="
            flex-1 text-[13px] text-zinc-800
            border border-zinc-300 rounded-lg px-3 py-2
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            disabled:opacity-50
          "
        >
          {REPAIR_ORDER_STATUSES.map(s => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      {/* Message */}
      <div className="flex gap-3">
        <label className="text-[12px] font-medium text-zinc-600 w-16 shrink-0 pt-2">
          Note
        </label>
        <textarea
          value={message}
          onChange={e => { setMessage(e.target.value); setError(null) }}
          rows={2}
          disabled={isPending}
          placeholder="Optional note — what happened, what's next..."
          className="
            flex-1 text-[13px] text-zinc-800
            border border-zinc-300 rounded-lg px-3 py-2 resize-none
            placeholder:text-zinc-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            disabled:opacity-50
          "
        />
      </div>

      {/* Notify customer toggle */}
      <div className="flex items-center gap-3 pl-[76px]">
        <button
          type="button"
          role="switch"
          aria-checked={notifyCustomer}
          onClick={() => setNotifyCustomer(p => !p)}
          disabled={isPending}
          className={`
            relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent
            transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
            disabled:opacity-50
            ${notifyCustomer ? 'bg-blue-500' : 'bg-zinc-300'}
          `}
        >
          <span
            className={`
              pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow
              transform transition-transform duration-150
              ${notifyCustomer ? 'translate-x-4' : 'translate-x-0'}
            `}
          />
        </button>
        <span className="text-[13px] text-zinc-600">
          Notify customer
          <span className="ml-1.5 text-[11px] text-zinc-400">(logged only — no message sent yet)</span>
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="pl-[76px]">
          <p className="text-[13px] text-red-600">{error}</p>
        </div>
      )}

      {/* Submit */}
      <div className="pl-[76px]">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isPending}
          className="
            inline-flex items-center gap-2
            bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50
            text-white text-[13px] font-semibold
            px-4 py-2 rounded-lg transition-colors
          "
        >
          {isPending ? <><Spinner /> Saving…</> : 'Save Update'}
        </button>
      </div>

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
