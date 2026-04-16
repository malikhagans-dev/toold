// lib/services/repairOrders.ts
// Server-side fetch helpers for repair orders.

import { createServerClient } from '@/lib/supabase/server'
import type { RepairOrder }   from '@/lib/types'

// ─── List ─────────────────────────────────────────────────────────────────────

export async function getRepairOrders(shopId: string): Promise<RepairOrder[]> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('repair_orders')
    .select(`
      id,
      title,
      status,
      estimate,
      created_at,
      updated_at,
      customer:customers ( id, name, phone ),
      vehicle:vehicles   ( id, year, make, model, license_plate )
    `)
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[getRepairOrders]', error)
    return []
  }

  return (data ?? []) as RepairOrder[]
}

// ─── Single ───────────────────────────────────────────────────────────────────

export async function getRepairOrder(id: string): Promise<RepairOrder | null> {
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
