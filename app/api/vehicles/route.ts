// app/api/vehicles/route.ts
// Minimal API route so the client-side form can re-fetch vehicles
// when the customer selection changes without a full page reload.
//
// GET /api/vehicles?customer_id=<uuid>
//
// Returns: Vehicle[]
// Error:   { error: string }

import { NextRequest, NextResponse } from 'next/server'
import { createServerClient }        from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const customerId = req.nextUrl.searchParams.get('customer_id')

  if (!customerId) {
    return NextResponse.json({ error: 'customer_id is required' }, { status: 400 })
  }

  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[GET /api/vehicles]', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data ?? [])
}
