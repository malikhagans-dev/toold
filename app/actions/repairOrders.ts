// app/actions/repairOrders.ts
// ─────────────────────────────────────────────────────────────────────────────
// Server Actions for repair order mutations.
// Using Next.js Server Actions (not API routes) keeps the code co-located
// and removes the need for fetch boilerplate in the component.
// These run on the server — Supabase service role key never touches the client.
// ─────────────────────────────────────────────────────────────────────────────

'use server'

import { revalidatePath } from 'next/cache'
import { createServerClient } from '@/lib/supabase/server'
import {
  type FixSummaryFormValues,
  FIX_SUMMARY_MAX_LENGTH,
  RESOLUTION_NOTES_MAX_LENGTH,
} from '@/lib/types'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ActionResult {
  success: boolean
  error?:  string
}

// ─── Validation ───────────────────────────────────────────────────────────────

function validateFixSummary(values: FixSummaryFormValues): string | null {
  const summary = values.fix_summary.trim()
  const notes   = values.resolution_notes.trim()

  if (!summary) {
    return 'Fix Summary is required.'
  }
  if (summary.length > FIX_SUMMARY_MAX_LENGTH) {
    return `Fix Summary must be ${FIX_SUMMARY_MAX_LENGTH} characters or fewer.`
  }
  if (notes.length > RESOLUTION_NOTES_MAX_LENGTH) {
    return `Resolution Notes must be ${RESOLUTION_NOTES_MAX_LENGTH} characters or fewer.`
  }

  return null // valid
}

// ─── updateFixSummary ─────────────────────────────────────────────────────────

/**
 * Save fix_summary and resolution_notes on a repair order.
 * Sets fix_completed_at on first save; preserves it on subsequent edits.
 */
export async function updateFixSummary(
  repairOrderId: string,
  values: FixSummaryFormValues
): Promise<ActionResult> {
  // 1. Validate
  const validationError = validateFixSummary(values)
  if (validationError) {
    return { success: false, error: validationError }
  }

  const supabase = createServerClient()

  // 2. Check if fix_completed_at is already set (don't overwrite first-save timestamp)
  const { data: existing, error: fetchError } = await supabase
    .from('repair_orders')
    .select('fix_completed_at')
    .eq('id', repairOrderId)
    .single()

  if (fetchError) {
    console.error('[updateFixSummary] fetch error:', fetchError)
    return { success: false, error: 'Could not load repair order.' }
  }

  // 3. Persist
  const { error: updateError } = await supabase
    .from('repair_orders')
    .update({
      fix_summary:      values.fix_summary.trim(),
      resolution_notes: values.resolution_notes.trim() || null,
      fix_completed_at: existing.fix_completed_at ?? new Date().toISOString(),
      updated_at:       new Date().toISOString(),
    })
    .eq('id', repairOrderId)

  if (updateError) {
    console.error('[updateFixSummary] update error:', updateError)
    return { success: false, error: 'Failed to save. Please try again.' }
  }

  // 4. Revalidate the RO detail page so the server component re-fetches
  revalidatePath(`/repair-orders/${repairOrderId}`)

  return { success: true }
}

// ─── clearFixSummary ──────────────────────────────────────────────────────────

/**
 * Wipe fix summary fields from a repair order.
 * Intentionally keeps fix_completed_at so we have an audit trail.
 */
export async function clearFixSummary(
  repairOrderId: string
): Promise<ActionResult> {
  const supabase = createServerClient()

  const { error } = await supabase
    .from('repair_orders')
    .update({
      fix_summary:      null,
      resolution_notes: null,
      updated_at:       new Date().toISOString(),
    })
    .eq('id', repairOrderId)

  if (error) {
    console.error('[clearFixSummary]', error)
    return { success: false, error: 'Failed to clear. Please try again.' }
  }

  revalidatePath(`/repair-orders/${repairOrderId}`)
  return { success: true }
}
