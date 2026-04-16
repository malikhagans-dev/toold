// app/actions/createRepairOrder.ts
// ─────────────────────────────────────────────────────────────────────────────
// Server Action: insert a new repair order into Supabase.
// Returns the new ID on success so the page can redirect to /repair-orders/[id].
// ─────────────────────────────────────────────────────────────────────────────

'use server'

import { createServerClient } from '@/lib/supabase/server'
import type { RepairOrderStatus } from '@/lib/types'

// ─── Input type ───────────────────────────────────────────────────────────────

export interface CreateRepairOrderInput {
  shop_id:     string
  customer_id: string
  vehicle_id:  string
  status:      RepairOrderStatus
  title:       string
  concern:     string
  diagnosis:   string
  estimate:    number | null
}

// ─── Result type ──────────────────────────────────────────────────────────────

export type CreateRepairOrderResult =
  | { success: true;  id: string }
  | { success: false; error: string }

// ─── Action ───────────────────────────────────────────────────────────────────

export async function createRepairOrder(
  input: CreateRepairOrderInput
): Promise<CreateRepairOrderResult> {
  // Basic presence validation — just enough for MVP
  if (!input.shop_id)     return { success: false, error: 'shop_id is required.' }
  if (!input.customer_id) return { success: false, error: 'customer_id is required.' }
  if (!input.vehicle_id)  return { success: false, error: 'vehicle_id is required.' }
  if (!input.title.trim()) return { success: false, error: 'Title is required.' }

  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('repair_orders')
    .insert({
      shop_id:     input.shop_id,
      customer_id: input.customer_id,
      vehicle_id:  input.vehicle_id,
      status:      input.status,
      title:       input.title.trim(),
      concern:     input.concern.trim()   || null,
      diagnosis:   input.diagnosis.trim() || null,
      estimate:    input.estimate ?? null,
    })
    .select('id')
    .single()

  if (error || !data) {
    console.error('[createRepairOrder]', error)
    return { success: false, error: error?.message ?? 'Failed to create repair order.' }
  }

  return { success: true, id: data.id }
}
