import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase'
import type { Listing } from '@/lib/supabase'
import { PhotoGallery } from '@/components/PhotoGallery'
import { ConditionBadge } from '@/components/ConditionBadge'
import { ProductSchema } from '@/components/ProductSchema'
import { ShareButton } from '@/components/ShareButton'

export const revalidate = 300

async function getListing(id: string): Promise<Listing | null> {
  const supabase = createServiceClient()
  const { data } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .single()
  return data as Listing | null
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const listing = await getListing(id)
  if (!listing) return {}
  const price = (listing.price_cents / 100).toFixed(0)
  return {
    title: `${listing.title} — $${price} | Pedalboardom Shop`,
    description:
      listing.description?.slice(0, 160) ??
      `${listing.condition} ${listing.title} for local pickup. $${price}`,
    openGraph: {
      title: listing.title,
      description: listing.description?.slice(0, 200) ?? '',
      images: listing.photos[0]
        ? [{ url: listing.photos[0].full_url }]
        : [],
    },
  }
}

function formatPrice(cents: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

export default async function ListingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const listing = await getListing(id)
  if (!listing) notFound()

  const savings =
    listing.reverb_price_cents && listing.reverb_price_cents > listing.price_cents
      ? Math.round(
          ((listing.reverb_price_cents - listing.price_cents) / listing.reverb_price_cents) * 100
        )
      : null

  const contactSubject = encodeURIComponent(`Interested in: ${listing.title}`)
  const contactBody = encodeURIComponent(
    `Hi,\n\nI'm interested in your listing for the ${listing.title} ($${listing.price_cents / 100}).\n\nListing: https://shop.pedalboardom.com/listing/${listing.id}\n\n`
  )

  return (
    <>
      <ProductSchema listing={listing} />

      <div className="min-h-screen">
        <header className="border-b border-white/10 px-4 py-4">
          <div className="max-w-6xl mx-auto flex items-center gap-3">
            <Link
              href="/shop"
              className="text-gray-400 hover:text-white text-sm transition-colors"
            >
              ← Back to Shop
            </Link>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <PhotoGallery photos={listing.photos} title={listing.title} />

            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-2xl font-bold text-white mb-2">{listing.title}</h1>
                <div className="flex flex-wrap items-center gap-2">
                  <ConditionBadge condition={listing.condition} />
                  {listing.local_only && (
                    <span className="text-xs bg-gray-800 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-full">
                      Local Pickup
                    </span>
                  )}
                  {listing.status === 'sold' && (
                    <span className="text-xs bg-red-900/50 text-red-300 border border-red-500/30 px-2 py-0.5 rounded-full">
                      SOLD
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-orange-400">
                  {formatPrice(listing.price_cents, listing.currency)}
                </span>
                {listing.reverb_price_cents &&
                  listing.reverb_price_cents > listing.price_cents && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 line-through text-sm">
                        {formatPrice(listing.reverb_price_cents, listing.currency)}
                      </span>
                      {savings && (
                        <span className="text-emerald-400 text-sm font-semibold">
                          Save {savings}%
                        </span>
                      )}
                    </div>
                  )}
              </div>

              {(listing.make || listing.model || listing.year || listing.finish) && (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 bg-gray-900 rounded-xl p-4">
                  {listing.make && (
                    <>
                      <dt className="text-xs text-gray-500 uppercase tracking-wide">Make</dt>
                      <dd className="text-sm text-white">{listing.make}</dd>
                    </>
                  )}
                  {listing.model && (
                    <>
                      <dt className="text-xs text-gray-500 uppercase tracking-wide">Model</dt>
                      <dd className="text-sm text-white">{listing.model}</dd>
                    </>
                  )}
                  {listing.year && (
                    <>
                      <dt className="text-xs text-gray-500 uppercase tracking-wide">Year</dt>
                      <dd className="text-sm text-white">{listing.year}</dd>
                    </>
                  )}
                  {listing.finish && (
                    <>
                      <dt className="text-xs text-gray-500 uppercase tracking-wide">Finish</dt>
                      <dd className="text-sm text-white">{listing.finish}</dd>
                    </>
                  )}
                </dl>
              )}

              {listing.description && (
                <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                  {listing.description}
                </div>
              )}

              {listing.status === 'active' && (
                <div className="flex flex-col sm:flex-row gap-3 mt-2">
                  <a
                    href={`mailto:jeremy.bulk@gmail.com?subject=${contactSubject}&body=${contactBody}`}
                    className="flex-1 bg-orange-500 hover:bg-orange-400 text-white font-semibold py-3 px-6 rounded-xl text-center transition-colors"
                  >
                    Contact to Buy
                  </a>
                  {listing.reverb_url && (
                    <a
                      href={listing.reverb_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-3 px-6 rounded-xl text-center transition-colors text-sm"
                    >
                      View on Reverb
                    </a>
                  )}
                </div>
              )}

              <ShareButton
                title={listing.title}
                url={`https://shop.pedalboardom.com/listing/${listing.id}`}
              />
            </div>
          </div>
        </main>
      </div>
    </>
  )
}
