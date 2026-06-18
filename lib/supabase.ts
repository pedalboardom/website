import { createBrowserClient, createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export type Listing = {
  id: string
  reverb_id: string | null
  title: string
  make: string | null
  model: string | null
  year: string | null
  finish: string | null
  condition: string | null
  description: string | null
  price_cents: number
  reverb_price_cents: number | null
  currency: string
  photos: ListingPhoto[]
  reverb_url: string | null
  status: 'active' | 'sold' | 'draft'
  local_only: boolean
  created_at: string
  updated_at: string
}

export type ListingPhoto = {
  full_url: string
  thumb_url: string
  large_url: string
}

export type ListingInsert = Omit<Listing, 'id' | 'created_at' | 'updated_at'>

// Browser client — safe to use in client components
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// Server component client — lazy-imports next/headers so it doesn't contaminate client bundles
export async function createServerSupabaseClient() {
  const { cookies } = await import('next/headers')
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )
}

// Service role client — server-side only, bypasses RLS
export function createServiceClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}
