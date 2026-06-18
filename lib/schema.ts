import type { Listing } from './supabase'

const CONDITION_MAP: Record<string, string> = {
  'Mint': 'https://schema.org/NewCondition',
  'Excellent': 'https://schema.org/UsedCondition',
  'Very Good': 'https://schema.org/UsedCondition',
  'Good': 'https://schema.org/UsedCondition',
  'Fair': 'https://schema.org/DamagedCondition',
  'Poor': 'https://schema.org/DamagedCondition',
}

export function toProductSchema(
  listing: Listing,
  baseUrl = 'https://shop.pedalboardom.com'
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listing.title,
    image: listing.photos.map((p) => p.full_url).filter(Boolean),
    description: listing.description ?? undefined,
    brand: listing.make ? { '@type': 'Brand', name: listing.make } : undefined,
    model: listing.model ?? undefined,
    offers: {
      '@type': 'Offer',
      price: (listing.price_cents / 100).toFixed(2),
      priceCurrency: listing.currency,
      availability:
        listing.status === 'active'
          ? 'https://schema.org/InStock'
          : 'https://schema.org/SoldOut',
      itemCondition:
        CONDITION_MAP[listing.condition ?? ''] ??
        'https://schema.org/UsedCondition',
      url: `${baseUrl}/listing/${listing.id}`,
      seller: { '@type': 'Organization', name: 'Pedalboardom' },
    },
  }
}
