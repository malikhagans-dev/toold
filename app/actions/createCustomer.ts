'use server'

// app/actions/createCustomer.ts

import { redirect }           from 'next/navigation'
import { createServerClient } from '@/lib/supabase/server'

export interface CreateCustomerInput {
  shop_id: string
  name:    string
  phone:   string
  email:   string
  notes:   string
}

export type CreateCustomerResult =
  | { success: true;  id: string }
  | { success: false; error: string }

export async function createCustomer(
  input: CreateCustomerInput
): Promise<CreateCustomerResult> {
  if (!input.name.trim()) {
    return { success: false, error: 'Name is required.' }
  }

  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('customers')
    .insert({
      shop_id: input.shop_id,
      name:    input.name.trim(),
      phone:   input.phone.trim() || null,
      email:   input.email.trim() || null,
      notes:   input.notes.trim() || null,
    })
    .select('id')
    .single()

  if (error || !data) {
    console.error('[createCustomer]', error)
    return { success: false, error: error?.message ?? 'Failed to create customer.' }
  }

  return { success: true, id: data.id }
}
