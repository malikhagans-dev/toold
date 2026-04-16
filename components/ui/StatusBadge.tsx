// components/ui/StatusBadge.tsx
// Reusable status badge. Used on the RO list and detail pages.
// Pulled out of page.tsx so both pages stay consistent automatically.

import { STATUS_LABELS } from '@/lib/types'
import type { RepairOrderStatus } from '@/lib/types'

const COLORS: Record<RepairOrderStatus, string> = {
  draft:            'bg-zinc-100 text-zinc-500',
  inspecting:       'bg-yellow-50 text-yellow-700 border border-yellow-200',
  pending_approval: 'bg-orange-50 text-orange-700 border border-orange-200',
  approved:         'bg-blue-50 text-blue-700 border border-blue-200',
  in_progress:      'bg-blue-50 text-blue-700 border border-blue-200',
  completed:        'bg-emerald-50 text-emerald-700 border border-emerald-200',
  invoiced:         'bg-purple-50 text-purple-700 border border-purple-200',
  paid:             'bg-emerald-100 text-emerald-800 border border-emerald-300',
}

export function StatusBadge({ status }: { status: RepairOrderStatus }) {
  return (
    <span className={`
      inline-flex items-center px-2.5 py-1 rounded-full
      text-[11px] font-semibold whitespace-nowrap
      ${COLORS[status] ?? 'bg-zinc-100 text-zinc-500'}
    `}>
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}
