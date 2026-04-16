// lib/supabase/client.ts
// Browser-side Supabase client — singleton pattern.
// Used in Client Components for reads that don't need Server Actions.

import { createClient } from '@supabase/supabase-js'

export function createClientBrowser() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}
