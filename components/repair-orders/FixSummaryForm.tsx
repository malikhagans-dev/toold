'use client'

// components/repair-orders/FixSummaryForm.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Inline edit form for Fix Summary on the RO detail page.
//
// UX decisions:
//   - View mode by default. One tap to enter edit mode — no separate page.
//   - fix_summary is required. resolution_notes is opt-in (collapsed).
//   - Character counters show limits without being annoying.
//   - Saving state is optimistic: button disables immediately, error rolls back.
//   - No modal. Mechanics don't want layers — everything on one screen.
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useTransition, useRef, useEffect } from 'react'
import type { RepairOrder, FixSummaryFormValues } from '@/lib/types'
import { FIX_SUMMARY_MAX_LENGTH, RESOLUTION_NOTES_MAX_LENGTH } from '@/lib/types'
import { updateFixSummary } from '@/app/actions/repairOrders'

// ─── Props ────────────────────────────────────────────────────────────────────

interface FixSummaryFormProps {
  repairOrder: Pick<
    RepairOrder,
    'id' | 'fix_summary' | 'resolution_notes' | 'fix_completed_at'
  >
}

// ─── Component ───────────────────────────────────────────────────────────────

export function FixSummaryForm({ repairOrder }: FixSummaryFormProps) {
  const [isEditing, setIsEditing]   = useState(false)
  const [error, setError]           = useState<string | null>(null)
  const [saved, setSaved]           = useState(false)
  const [showNotes, setShowNotes]   = useState(!!repairOrder.resolution_notes)
  const [isPending, startTransition] = useTransition()

  const [values, setValues] = useState<FixSummaryFormValues>({
    fix_summary:      repairOrder.fix_summary      ?? '',
    resolution_notes: repairOrder.resolution_notes ?? '',
  })

  // Track what's committed to DB so cancel restores correctly
  const committed = useRef<FixSummaryFormValues>({
    fix_summary:      repairOrder.fix_summary      ?? '',
    resolution_notes: repairOrder.resolution_notes ?? '',
  })

  const summaryRef = useRef<HTMLTextAreaElement>(null)
  const hasContent = !!repairOrder.fix_summary

  // Auto-focus summary field when entering edit mode
  useEffect(() => {
    if (isEditing) {
      setTimeout(() => summaryRef.current?.focus(), 0)
    }
  }, [isEditing])

  // Clear saved flash after 2.5s
  useEffect(() => {
    if (!saved) return
    const t = setTimeout(() => setSaved(false), 2500)
    return () => clearTimeout(t)
  }, [saved])

  // ── Handlers ──────────────────────────────────────────────────────────────

  function handleEdit() {
    // Sync form state with latest committed values before opening
    setValues({
      fix_summary:      committed.current.fix_summary,
      resolution_notes: committed.current.resolution_notes,
    })
    setShowNotes(!!committed.current.resolution_notes)
    setError(null)
    setIsEditing(true)
  }

  function handleCancel() {
    setValues({
      fix_summary:      committed.current.fix_summary,
      resolution_notes: committed.current.resolution_notes,
    })
    setError(null)
    setIsEditing(false)
  }

  function handleChange(field: keyof FixSummaryFormValues, val: string) {
    setValues(prev => ({ ...prev, [field]: val }))
    setError(null)
  }

  function handleSave() {
    const trimmed = values.fix_summary.trim()
    if (!trimmed) {
      setError('Fix Summary is required before saving.')
      summaryRef.current?.focus()
      return
    }

    startTransition(async () => {
      const result = await updateFixSummary(repairOrder.id, values)

      if (!result.success) {
        setError(result.error ?? 'Something went wrong. Please try again.')
        return
      }

      // Commit to local ref so cancel restores correctly
      committed.current = { ...values }
      setIsEditing(false)
      setSaved(true)
    })
  }

  // ── Render: View mode ─────────────────────────────────────────────────────

  if (!isEditing) {
    return (
      <section className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-100">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Fix Summary
            </span>
            {hasContent && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 8 8">
                  <circle cx="4" cy="4" r="4" />
                </svg>
                Documented
              </span>
            )}
            {saved && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-600 border border-blue-200 animate-fade-in">
                ✓ Saved
              </span>
            )}
          </div>
          <button
            onClick={handleEdit}
            className="text-[13px] font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            {hasContent ? 'Edit' : 'Add'}
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4">
          {hasContent ? (
            <ViewContent
              fixSummary={committed.current.fix_summary}
              resolutionNotes={committed.current.resolution_notes}
              fixCompletedAt={repairOrder.fix_completed_at}
            />
          ) : (
            <EmptyPrompt onAdd={handleEdit} />
          )}
        </div>
      </section>
    )
  }

  // ── Render: Edit mode ─────────────────────────────────────────────────────

  return (
    <section className="rounded-xl border border-blue-400 bg-white overflow-hidden ring-2 ring-blue-100">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-zinc-100 bg-blue-50/40">
        <span className="text-xs font-semibold tracking-widest text-zinc-500 uppercase">
          Fix Summary
        </span>
        <span className="text-[11px] text-blue-500 font-medium">editing</span>
      </div>

      {/* Form */}
      <div className="px-5 py-4 space-y-5">

        {/* fix_summary — required */}
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label
              htmlFor="fix_summary"
              className="text-[13px] font-semibold text-zinc-700"
            >
              How was it fixed?
              <span className="text-red-500 ml-0.5">*</span>
            </label>
            <CharCount current={values.fix_summary.length} max={FIX_SUMMARY_MAX_LENGTH} />
          </div>
          <textarea
            ref={summaryRef}
            id="fix_summary"
            rows={3}
            maxLength={FIX_SUMMARY_MAX_LENGTH}
            disabled={isPending}
            placeholder="e.g. Replaced front right CV axle. Cleaned the joint, repacked with grease, torqued castle nut to 150 ft-lbs."
            value={values.fix_summary}
            onChange={e => handleChange('fix_summary', e.target.value)}
            className={`
              w-full text-[14px] leading-relaxed text-zinc-800
              border rounded-lg px-3.5 py-2.5 resize-none
              placeholder:text-zinc-400
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-shadow
              ${error && !values.fix_summary.trim() ? 'border-red-400 bg-red-50/40' : 'border-zinc-300'}
            `}
          />
        </div>

        {/* resolution_notes — optional, opt-in */}
        {!showNotes ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() => setShowNotes(true)}
            className="text-[13px] text-zinc-400 hover:text-zinc-600 underline underline-offset-2 transition-colors disabled:opacity-50"
          >
            + Add detailed resolution notes
          </button>
        ) : (
          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <label
                htmlFor="resolution_notes"
                className="text-[13px] font-semibold text-zinc-700"
              >
                Resolution Notes
                <span className="ml-1.5 text-[11px] font-normal text-zinc-400">optional</span>
              </label>
              <CharCount current={values.resolution_notes.length} max={RESOLUTION_NOTES_MAX_LENGTH} />
            </div>
            <textarea
              id="resolution_notes"
              rows={5}
              maxLength={RESOLUTION_NOTES_MAX_LENGTH}
              disabled={isPending}
              placeholder="Root cause, part numbers, torque specs, tips for next time, anything worth knowing..."
              value={values.resolution_notes}
              onChange={e => handleChange('resolution_notes', e.target.value)}
              className="
                w-full text-[14px] leading-relaxed text-zinc-800
                border border-zinc-300 rounded-lg px-3.5 py-2.5 resize-none
                placeholder:text-zinc-400
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-shadow
              "
            />
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setShowNotes(false)
                handleChange('resolution_notes', '')
              }}
              className="mt-1 text-[12px] text-zinc-400 hover:text-zinc-500 transition-colors disabled:opacity-50"
            >
              Remove resolution notes
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5">
            <svg className="w-4 h-4 text-red-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <p className="text-[13px] text-red-700">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="
              inline-flex items-center gap-2
              bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50
              text-white text-[13px] font-semibold
              px-4 py-2.5 rounded-lg
              transition-colors
            "
          >
            {isPending ? (
              <>
                <Spinner />
                Saving…
              </>
            ) : (
              'Save Summary'
            )}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            disabled={isPending}
            className="text-[13px] text-zinc-500 hover:text-zinc-700 font-medium transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>

      </div>
    </section>
  )
}

// ─── View content ─────────────────────────────────────────────────────────────

function ViewContent({
  fixSummary,
  resolutionNotes,
  fixCompletedAt,
}: {
  fixSummary:      string
  resolutionNotes: string
  fixCompletedAt:  string | null
}) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase mb-1">
          How it was fixed
        </p>
        <p className="text-[14px] text-zinc-800 leading-relaxed">{fixSummary}</p>
      </div>

      {resolutionNotes && (
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase mb-1">
            Resolution Notes
          </p>
          <p className="text-[14px] text-zinc-700 leading-relaxed whitespace-pre-wrap">
            {resolutionNotes}
          </p>
        </div>
      )}

      {fixCompletedAt && (
        <p className="text-[11px] text-zinc-400">
          Documented {formatRelativeTime(fixCompletedAt)}
        </p>
      )}
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyPrompt({ onAdd }: { onAdd: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className="
        w-full flex flex-col items-center justify-center gap-2.5 py-7
        rounded-lg border-2 border-dashed border-zinc-200
        hover:border-blue-300 hover:bg-blue-50/30
        transition-colors group
      "
    >
      <div className="
        w-9 h-9 rounded-full bg-zinc-100 group-hover:bg-blue-100
        flex items-center justify-center transition-colors
      ">
        <svg className="w-4 h-4 text-zinc-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-[13px] font-semibold text-zinc-500 group-hover:text-blue-600 transition-colors">
          Document how this was fixed
        </p>
        <p className="text-[12px] text-zinc-400 mt-0.5">
          Builds your shop's knowledge base over time
        </p>
      </div>
    </button>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function CharCount({ current, max }: { current: number; max: number }) {
  const nearLimit = current > max * 0.85
  return (
    <span className={`text-[11px] tabular-nums ${nearLimit ? 'text-amber-500' : 'text-zinc-400'}`}>
      {current}/{max}
    </span>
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

// ─── Util (inline to avoid import) ───────────────────────────────────────────

function formatRelativeTime(iso: string): string {
  const diffMs    = Date.now() - new Date(iso).getTime()
  const diffMins  = Math.floor(diffMs / 60_000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays  = Math.floor(diffHours / 24)

  if (diffMins < 1)   return 'just now'
  if (diffMins < 60)  return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 7)   return `${diffDays} days ago`

  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date(iso))
}
