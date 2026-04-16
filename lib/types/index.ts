// lib/types/index.ts
// ─────────────────────────────────────────────────────────────────────────────
// Central type definitions for TOOL'D.
// These mirror the Supabase schema directly.
// When you run `supabase gen types typescript` these can be replaced by the
// generated output — keep field names identical so the swap is mechanical.
// ─────────────────────────────────────────────────────────────────────────────

export type UUID = string

// ─── Enums ────────────────────────────────────────────────────────────────────

export type RepairOrderStatus =
  | 'draft'
  | 'inspecting'
  | 'pending_approval'
  | 'approved'
  | 'in_progress'
  | 'completed'
  | 'invoiced'
  | 'paid'

export const REPAIR_ORDER_STATUSES: RepairOrderStatus[] = [
  'draft',
  'inspecting',
  'pending_approval',
  'approved',
  'in_progress',
  'completed',
  'invoiced',
  'paid',
]

export const STATUS_LABELS: Record<RepairOrderStatus, string> = {
  draft:            'Draft',
  inspecting:       'Inspecting',
  pending_approval: 'Pending Approval',
  approved:         'Approved',
  in_progress:      'In Progress',
  completed:        'Completed',
  invoiced:         'Invoiced',
  paid:             'Paid',
}

// ─── Shop ─────────────────────────────────────────────────────────────────────

export interface Shop {
  id:                    UUID
  name:                  string
  phone:                 string | null
  email:                 string | null
  logo_url:              string | null
  stripe_secret_key_set: boolean       // flag only — never expose the actual key
  created_at:            string
  updated_at:            string
}

// ─── Customer ─────────────────────────────────────────────────────────────────

export interface Customer {
  id:         UUID
  shop_id:    UUID
  name:       string
  phone:      string | null
  email:      string | null
  notes:      string | null
  created_at: string
  updated_at: string
}

// ─── Vehicle ──────────────────────────────────────────────────────────────────

export interface Vehicle {
  id:            UUID
  shop_id:       UUID
  customer_id:   UUID
  year:          number | null
  make:          string | null
  model:         string | null
  vin:           string | null
  license_plate: string | null
  color:         string | null
  created_at:    string
  updated_at:    string
}

// ─── Repair Order ─────────────────────────────────────────────────────────────

export interface RepairOrder {
  id:          UUID
  shop_id:     UUID
  customer_id: UUID
  vehicle_id:  UUID
  status:      RepairOrderStatus

  // Job detail
  title:     string | null
  concern:   string | null   // customer-reported complaint
  diagnosis: string | null   // mechanic's finding
  notes:     string | null   // internal shop notes
  estimate:  number | null   // dollar amount

  // Fix Summary — how the repair was actually resolved.
  // Nullable: filled in at or after job completion.
  // Future: extracted into knowledge_base table for cross-shop search.
  fix_summary:      string | null
  resolution_notes: string | null
  fix_completed_at: string | null  // when fix summary was first documented

  // Mileage
  mileage_in:  number | null
  mileage_out: number | null

  created_at: string
  updated_at: string

  // Joined relations — present only when query includes them
  customer?: Customer
  vehicle?:  Vehicle
}

// ─── Fix Summary form shape ───────────────────────────────────────────────────
// Isolated to keep the form handler focused.
// If Fix Summary ever becomes its own table, only this type + the service change.

export interface FixSummaryFormValues {
  fix_summary:      string  // required when submitting, nullable in DB
  resolution_notes: string  // always optional
}

// Validation constraints — match the DB CHECK constraints exactly
export const FIX_SUMMARY_MAX_LENGTH      = 600
export const RESOLUTION_NOTES_MAX_LENGTH = 4000

// ─── Status Update (timeline log) ────────────────────────────────────────────

export interface StatusUpdate {
  id:              UUID
  repair_order_id: UUID
  status:          RepairOrderStatus
  message:         string | null
  notify_customer: boolean          // MVP: logged, not sent
  created_at:      string
}

// ─── Media ────────────────────────────────────────────────────────────────────

export type MediaType = 'image' | 'video'

export interface RepairOrderMedia {
  id:              UUID
  repair_order_id: UUID
  shop_id:         UUID
  storage_path:    string
  public_url:      string | null
  media_type:      MediaType
  caption:         string | null
  created_at:      string
}

// ─── Invoice ──────────────────────────────────────────────────────────────────

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'void'

export interface Invoice {
  id:                   UUID
  repair_order_id:      UUID
  shop_id:              UUID
  subtotal:             number
  tax_rate:             number
  tax_amount:           number
  total:                number
  status:               InvoiceStatus
  stripe_payment_link:  string | null
  due_date:             string | null
  created_at:           string
  updated_at:           string
}
