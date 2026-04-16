// lib/mock/repairOrderMock.ts
// ─────────────────────────────────────────────────────────────────────────────
// TEMPORARY — MVP development only.
// Used as a fallback when no real repair order is found in Supabase.
// TO REMOVE: delete this file and remove the import + fallback lines in
//   app/(dashboard)/repair-orders/[id]/page.tsx  (marked with TODO: REMOVE MOCK)
// ─────────────────────────────────────────────────────────────────────────────

import type { RepairOrder, StatusUpdate } from '@/lib/types'

export const MOCK_REPAIR_ORDER: RepairOrder = {
  id:          'mock-ro-0001',
  shop_id:     'mock-shop-0001',
  customer_id: 'mock-customer-0001',
  vehicle_id:  'mock-vehicle-0001',
  status:      'completed',

  title:    'Front Right CV Axle Replacement',
  concern:  'Customer reports a clicking noise from the front right when making slow turns. Gets louder when turning left at low speed.',
  diagnosis:'CV axle boot on the front right is torn. Grease has been expelled and the joint is visibly worn. Joint has excessive play — axle replacement required.',
  notes:    'Customer approved repair same day. Advised to also check rear diff fluid at next service — slightly dark but within range for now.',
  estimate: 340.00,

  fix_summary:
    'Replaced front right CV axle with OEM-spec unit. Cleaned hub bearing surface, installed new axle nut, torqued castle nut to 150 ft-lbs, and secured with new cotter pin.',

  resolution_notes:
    'Used Dorman 932-209 (OEM-equivalent, confirmed fitment for 2019 Tacoma 4WD). Hub nut was seized — required impact wrench and penetrating oil. Inspected hub bearing before reassembly — no play detected, bearing is good. Test drove 3 miles including several low-speed turns. Click fully resolved. Customer drove off and confirmed no noise.',

  fix_completed_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(), // 90 min ago

  mileage_in:  64_830,
  mileage_out: 64_857,

  created_at: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString(), // 7 hours ago
  updated_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),

  customer: {
    id:         'mock-customer-0001',
    shop_id:    'mock-shop-0001',
    name:       'John Martinez',
    phone:      '(443) 555-0182',
    email:      'jmartinez@email.com',
    notes:      'Prefers text over calls. Has a second vehicle — 2015 Honda Civic.',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
  },

  vehicle: {
    id:            'mock-vehicle-0001',
    shop_id:       'mock-shop-0001',
    customer_id:   'mock-customer-0001',
    year:          2019,
    make:          'Toyota',
    model:         'Tacoma',
    vin:           '3TMCZ5AN9KM241587',
    license_plate: '7KRT429',
    color:         'Cement Gray',
    created_at:    new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
    updated_at:    new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
  },
}

export const MOCK_STATUS_UPDATES: StatusUpdate[] = [
  {
    id:              'mock-su-0003',
    repair_order_id: 'mock-ro-0001',
    status:          'completed',
    message:         'CV axle replaced and test driven. Clicking noise fully resolved.',
    notify_customer: true,
    created_at:      new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id:              'mock-su-0002',
    repair_order_id: 'mock-ro-0001',
    status:          'in_progress',
    message:         'Axle removal underway. Hub nut seized — using penetrating oil.',
    notify_customer: false,
    created_at:      new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id:              'mock-su-0001',
    repair_order_id: 'mock-ro-0001',
    status:          'inspecting',
    message:         'Vehicle on lift. Confirmed torn CV boot and joint wear. Estimate sent to customer.',
    notify_customer: true,
    created_at:      new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  },
]