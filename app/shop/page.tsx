import type { Metadata } from 'next'
import { createServiceClient } from '@/lib/supabase'
import type { Listing } from '@/lib/supabase'
import { ListingCard } from '@/components/ListingCard'

export const metadata: Metadata = {
  title: 'Pedalboardom Shop — Local Pickup Guitar Pedals',
  description:
    'Guitar pedals for local pickup. Same gear as Reverb, priced cheaper for local buyers.',
  openGraph: {
    title: 'Pedalboardom Shop',
    description: 'Guitar pedals for local pickup — priced cheaper than Reverb.',
    url: 'https://shop.pedalboardom.com',
  },
}

export const revalidate = 300 // 5 minutes

async function getListings(): Promise<Listing[]> {
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .in('status', ['active', 'sold'])
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as Listing[]
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ condition?: string; sort?: string }>
}) {
  const params = await searchParams
  let listings: Listing[] = []

  try {
    listings = await getListings()
  } catch {
    // Supabase not configured yet — show empty state
  }

  const conditions = [...new Set(listings.map((l) => l.condition).filter(Boolean))] as string[]

  let filtered = listings
  if (params.condition) {
    filtered = filtered.filter((l) => l.condition === params.condition)
  }

  if (params.sort === 'price-asc') {
    filtered = [...filtered].sort((a, b) => a.price_cents - b.price_cents)
  } else if (params.sort === 'price-desc') {
    filtered = [...filtered].sort((a, b) => b.price_cents - a.price_cents)
  }

  const active = filtered.filter((l) => l.status === 'active')
  const sold = filtered.filter((l) => l.status === 'sold')

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">
            Pedal<span className="text-orange-500">boardom</span>{' '}
            <span className="text-gray-400 font-normal">Shop</span>
          </h1>
          <a
            href="https://pedalboardom.com"
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            ← All Projects
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <FilterLink href="/listing" condition={params.condition} sort={params.sort} target={undefined}>
            All
          </FilterLink>
          {conditions.map((c) => (
            <FilterLink key={c} href="/listing" condition={params.condition} sort={params.sort} target={c}>
              {c}
            </FilterLink>
          ))}
          <div className="ml-auto flex gap-2">
            <SortLink sort={params.sort} target="newest" condition={params.condition}>
              Newest
            </SortLink>
            <SortLink sort={params.sort} target="price-asc" condition={params.condition}>
              Price ↑
            </SortLink>
            <SortLink sort={params.sort} target="price-desc" condition={params.condition}>
              Price ↓
            </SortLink>
          </div>
        </div>

        {active.length === 0 && sold.length === 0 ? (
          <div className="text-center py-24 text-gray-500">
            <p className="text-4xl mb-4">🎸</p>
            <p className="text-lg font-medium text-gray-400">No listings yet</p>
            <p className="text-sm mt-1">
              Check back soon, or{' '}
              <a
                href="mailto:jeremy.bulk@gmail.com"
                className="text-orange-400 hover:underline"
              >
                get in touch
              </a>{' '}
              if you&apos;re looking for something specific.
            </p>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <section>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {active.map((l) => (
                    <ListingCard key={l.id} listing={l} />
                  ))}
                </div>
              </section>
            )}

            {sold.length > 0 && (
              <section className="mt-12">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                  Recently Sold
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {sold.map((l) => (
                    <ListingCard key={l.id} listing={l} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function FilterLink({
  children,
  condition,
  sort,
  target,
}: {
  children: React.ReactNode
  href: string
  condition: string | undefined
  sort: string | undefined
  target: string | undefined
}) {
  const isActive = condition === target
  const params = new URLSearchParams()
  if (target) params.set('condition', target)
  if (sort && sort !== 'newest') params.set('sort', sort)
  const href = params.size ? `/shop?${params}` : '/shop'
  return (
    <a
      href={href}
      className={`px-3 py-1 rounded-full text-sm transition-colors ${
        isActive
          ? 'bg-orange-500 text-white'
          : 'bg-gray-800 text-gray-400 hover:text-white'
      }`}
    >
      {children}
    </a>
  )
}

function SortLink({
  children,
  sort,
  target,
  condition,
}: {
  children: React.ReactNode
  sort: string | undefined
  target: string
  condition: string | undefined
}) {
  const isActive = sort === target || (!sort && target === 'newest')
  const params = new URLSearchParams()
  if (condition) params.set('condition', condition)
  if (target !== 'newest') params.set('sort', target)
  const href = params.size ? `/shop?${params}` : '/shop'
  return (
    <a
      href={href}
      className={`px-3 py-1 rounded-full text-sm transition-colors ${
        isActive
          ? 'bg-gray-700 text-white'
          : 'bg-transparent text-gray-500 hover:text-white'
      }`}
    >
      {children}
    </a>
  )
}
