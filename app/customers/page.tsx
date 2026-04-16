// app/customers/page.tsx
// Server Component — fetches all customers and renders the list.

import Link from 'next/link'
import { getCustomers } from '@/lib/services/customers'
import type { Customer } from '@/lib/types'

// TODO: REPLACE with session shop_id when auth is wired
const TEMP_SHOP_ID = 'fc397ebb-13f5-4731-b03b-0bc7dd0d9fcb'

export default async function CustomersPage() {
  const customers = await getCustomers(TEMP_SHOP_ID)

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Customers</h1>
          <p className="text-[13px] text-zinc-400 mt-0.5">
            {customers.length === 0
              ? 'No customers yet.'
              : `${customers.length} customer${customers.length === 1 ? '' : 's'}`}
          </p>
        </div>

        <Link
          href="/customers/new"
          className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New Customer
        </Link>
      </div>

      {customers.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-xl border-2 border-dashed border-zinc-200">
          <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-zinc-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 002.625.372A9.375 9.375 0 1010.5 17.25"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 8.25h.008v.008H15V8.25zm-6 0h.008v.008H9V8.25zm3 3a3 3 0 013 3m-6 0a3 3 0 013-3m9 7.5v-3.375c0-1.036-.84-1.875-1.875-1.875H15.75"
              />
            </svg>
          </div>

          <div className="text-center">
            <p className="text-[14px] font-semibold text-zinc-600">No customers yet</p>
            <p className="text-[13px] text-zinc-400 mt-0.5">
              Add your first customer to get started.
            </p>
          </div>

          <Link
            href="/customers/new"
            className="mt-1 inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-[13px] font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            Create Customer
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden divide-y divide-zinc-100">
          {customers.map((customer) => (
            <CustomerRow key={customer.id} customer={customer} />
          ))}
        </div>
      )}
    </div>
  )
}

function CustomerRow({ customer }: { customer: Customer }) {
  return (
    <Link
      href={`/customers/${customer.id}`}
      className="flex items-center gap-4 px-5 py-4 hover:bg-zinc-50 transition-colors group"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[14px] font-semibold text-zinc-900 truncate group-hover:text-blue-600 transition-colors">
            {customer.name}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          {customer.phone && (
            <span className="text-[12px] text-zinc-500">{customer.phone}</span>
          )}
          {customer.phone && customer.email && (
            <span className="text-zinc-300 text-[12px]">·</span>
          )}
          {customer.email && (
            <span className="text-[12px] text-zinc-400 truncate">{customer.email}</span>
          )}
          {!customer.phone && !customer.email && (
            <span className="text-[12px] text-zinc-400">No contact info</span>
          )}
        </div>
      </div>

      <div className="text-right shrink-0">
        <p className="text-[11px] text-zinc-400">
          {formatDate(customer.created_at)}
        </p>
      </div>

      <svg
        className="w-4 h-4 text-zinc-300 group-hover:text-zinc-400 shrink-0 transition-colors"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  )
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso))
}
