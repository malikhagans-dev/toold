// app/(dashboard)/repair-orders/new/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Split into two layers:
//
//   NewRepairOrderPage  (Server Component)
//     — fetches the customer list server-side so there's no loading flash
//     — passes customers as a prop to the form
//
//   NewRepairOrderForm  (Client Component)
//     — handles all interactivity
//     — re-fetches vehicles via /api/vehicles?customer_id= when customer changes
//     — submits via the existing createRepairOrder server action
//
// TEMP_SHOP_ID is still hardcoded here. Replace it with the auth session
// shop_id when auth is wired. Search for TODO: REPLACE.
// ─────────────────────────────────────────────────────────────────────────────

import { getCustomers }      from '@/lib/services/customers'
import { NewRepairOrderForm } from '@/components/repair-orders/NewRepairOrderForm'

// TODO: REPLACE — swap with real shop_id from auth session when ready
const TEMP_SHOP_ID = 'fc397ebb-13f5-4731-b03b-0bc7dd0d9fcb'

export default async function NewRepairOrderPage() {
  const customers = await getCustomers(TEMP_SHOP_ID)

  return (
    <NewRepairOrderForm
      customers={customers}
      shopId={TEMP_SHOP_ID}
    />
  )
}
