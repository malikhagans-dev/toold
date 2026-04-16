'use server'

import { createServerClient } from '@/lib/supabase/server'

export interface CreateVehicleInput {
  shop_id: string
  customer_id: string
  year: number | null
  make: string
  model: string
  license_plate: string
  color: string
  vin: string
}

export type CreateVehicleResult =
  | { success: true; id: string }
  | { success: false; error: string }

export async function createVehicle(
  input: CreateVehicleInput
): Promise<CreateVehicleResult> {
  if (!input.customer_id) {
    return { success: false, error: 'customer_id is required.' }
  }

  if (!input.make.trim()) {
    return { success: false, error: 'Make is required.' }
  }

  if (!input.model.trim()) {
    return { success: false, error: 'Model is required.' }
  }

  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('vehicles')
    .insert({
      shop_id: input.shop_id,
      customer_id: input.customer_id,
      year: input.year ?? null,
      make: input.make.trim(),
      model: input.model.trim(),
      license_plate: input.license_plate.trim() || null,
      color: input.color.trim() || null,
      vin: input.vin.trim() || null,
    })
    .select('id')
    .single()

  if (error || !data) {
    console.error('[createVehicle]', error)
    return { success: false, error: error?.message ?? 'Failed to create vehicle.' }
  }

  return { success: true, id: data.id }
}