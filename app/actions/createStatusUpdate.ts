'use server'

// app/actions/createStatusUpdate.ts
// Inserts a status_updates row and syncs repair_orders.status in one shot.
// Both writes go to Supabase sequentially — good enough for MVP.
// Future: wrap in a Postgres function/transaction if atomicity becomes critical.

import { revalidatePath }    from 'next/cache'
import { createServerClient } from '@/lib/supabase/server'
import type { RepairOrderStatus } from '@/lib/types'

export interface CreateStatusUpdateInput {
  repair_order_id: string
  status:          RepairOrderStatus
  message:         string
  notify_customer: boolean
}

export type CreateStatusUpdateResult =
  | { success: true }
  | { success: false; error: string }

export async function createStatusUpdate(
  input: CreateStatusUpdateInput
): Promise<CreateStatusUpdateResult> {
  if (!input.repair_order_id) return { success: false, error: 'repair_order_id is required.' }
  if (!input.status)          return { success: false, error: 'Status is required.' }

  const supabase = createServerClient()

  // 1. Insert the timeline entry
  const { error: insertError } = await supabase
    .from('status_updates')
    .insert({
      repair_order_id: input.repair_order_id,
      status:          input.status,
      message:         input.message.trim() || null,
      notify_customer: input.notify_customer,
    })

  if (insertError) {
    console.error('[createStatusUpdate] insert error:', insertError)
    return { success: false, error: insertError.message }
  }

  // 2. Sync the RO's own status field
  const { error: updateError } = await supabase
    .from('repair_orders')
    .update({
      status:     input.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', input.repair_order_id)

  if (updateError) {
    console.error('[createStatusUpdate] update error:', updateError)
    return { success: false, error: updateError.message }
  }

  // 3. Revalidate so the Server Component re-fetches the timeline
  revalidatePath(`/repair-orders/${input.repair_order_id}`)

  return { success: true }
}
