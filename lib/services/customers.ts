// lib/services/customers.ts
// Fetch helpers used server-side. Keep these thin — just Supabase queries.

import { createServerClient } from '@/lib/supabase/server'
import type { Customer, Vehicle } from '@/lib/types'

interface RepairOrderSummary {
  id: string
  title: string | null
  status: string
  estimate: number | null
  created_at: string
  vehicle: { year: number | null; make: string | null; model: string | null } | null
}

export async function getCustomers(shopId: string): Promise<Customer[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('customers')
    .select('id, shop_id, name, phone, email, notes, created_at, updated_at')
    .eq('shop_id', shopId)
    .order('name', { ascending: true })

  if (error) {
    console.error('[getCustomers]', error)
    return []
  }
  return data ?? []
}

export async function getVehiclesByCustomer(customerId: string): Promise<Vehicle[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[getVehiclesByCustomer]', error)
    return []
  }
  return data ?? []
}

export async function getCustomer(
  customerId: string
): Promise<Customer | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('id', customerId)
    .single()

  if (error || !data) {
    console.error('[getCustomer]', error)
    return null
  }
  return data
}

export async function getRepairOrdersByCustomer(
  customerId: string
): Promise<RepairOrderSummary[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('repair_orders')
    .select('id, title, status, estimate, created_at, vehicle:vehicles(year, make, model)')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[getRepairOrdersByCustomer]', error)
    return []
  }

  return (data ?? []).map((ro: any) => ({
    id: ro.id,
    title: ro.title,
    status: ro.status,
    estimate: ro.estimate,
    created_at: ro.created_at,
    vehicle: Array.isArray(ro.vehicle) ? ro.vehicle[0] ?? null : ro.vehicle,
  }))
}