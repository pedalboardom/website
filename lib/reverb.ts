import type { ListingInsert, ListingPhoto } from './supabase'

const REVERB_API = 'https://api.reverb.com/api'
const REVERB_HEADERS = {
  Accept: 'application/hal+json',
  'Accept-Version': '3.0',
  'Content-Type': 'application/hal+json',
}

export type ReverbListing = {
  id: string | number
  title: string
  make: string
  model: string
  finish: string
  year: string
  condition: { display_name: string }
  description: string
  price: { amount: string; currency: string }
  buyer_price?: { amount: string; currency: string }
  photos: ReverbPhoto[]
  slug: string
  state?: { slug: string }
  _links?: { web?: { href: string } }
}

type ReverbPhoto = {
  full?: string
  _links?: {
    large_crop?: { href: string }
    small_crop?: { href: string }
  }
}

type ReverbListingsResponse = {
  listings: ReverbListing[]
  current_page: number
  total_pages: number
}

function mapPhotos(photos: ReverbPhoto[]): ListingPhoto[] {
  return photos.map((p) => ({
    full_url: p._links?.large_crop?.href ?? p.full ?? '',
    thumb_url: p._links?.small_crop?.href ?? p.full ?? '',
    large_url: p._links?.large_crop?.href ?? p.full ?? '',
  }))
}

export function mapReverbListing(r: ReverbListing): ListingInsert {
  const priceCents = Math.round(parseFloat(r.price.amount) * 100)
  return {
    reverb_id: String(r.id),
    title: r.title,
    make: r.make ?? null,
    model: r.model ?? null,
    year: r.year ?? null,
    finish: r.finish ?? null,
    condition: r.condition?.display_name ?? null,
    description: r.description ?? null,
    price_cents: priceCents,
    reverb_price_cents: priceCents,
    currency: r.price.currency ?? 'USD',
    photos: mapPhotos(r.photos ?? []),
    reverb_url: r._links?.web?.href ?? `https://reverb.com/item/${r.slug}`,
    status: 'active',
    local_only: true,
  }
}

export async function fetchReverbListings(
  token: string,
  page = 1
): Promise<ReverbListingsResponse> {
  const res = await fetch(
    `${REVERB_API}/my/listings?state=live&page=${page}&per_page=50`,
    { headers: { ...REVERB_HEADERS, Authorization: `Bearer ${token}` } }
  )
  if (!res.ok) {
    throw new Error(`Reverb API error: ${res.status} ${await res.text()}`)
  }
  return res.json()
}

export async function fetchAllReverbListings(
  token: string
): Promise<ReverbListing[]> {
  const first = await fetchReverbListings(token, 1)
  const listings = [...first.listings]

  const remainingPages = Array.from(
    { length: first.total_pages - 1 },
    (_, i) => i + 2
  )
  for (const page of remainingPages) {
    const data = await fetchReverbListings(token, page)
    listings.push(...data.listings)
  }

  return listings
}
