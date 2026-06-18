import Image from 'next/image'
import Link from 'next/link'
import type { Listing } from '@/lib/supabase'
import { ConditionBadge } from './ConditionBadge'

function formatPrice(cents: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

function savingsPercent(local: number, reverb: number): number {
  return Math.round(((reverb - local) / reverb) * 100)
}

export function ListingCard({ listing }: { listing: Listing }) {
  const photo = listing.photos[0]
  const savings =
    listing.reverb_price_cents && listing.reverb_price_cents > listing.price_cents
      ? savingsPercent(listing.price_cents, listing.reverb_price_cents)
      : null

  return (
    <Link
      href={`/listing/${listing.id}`}
      className="group relative flex flex-col rounded-xl overflow-hidden border border-white/10 bg-gray-900 hover:border-orange-500/50 transition-colors"
    >
      <div className="relative aspect-square bg-gray-800">
        {photo ? (
          <Image
            src={photo.thumb_url || photo.full_url}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-600 text-sm">
            No photo
          </div>
        )}
        {listing.status === 'sold' && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-black/60"
            data-testid="sold-overlay"
          >
            <span className="text-white font-bold text-2xl tracking-widest rotate-[-15deg]">
              SOLD
            </span>
          </div>
        )}
        {savings && (
          <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            Save {savings}%
          </div>
        )}
        {listing.local_only && (
          <div className="absolute top-2 left-2 bg-gray-800/90 text-orange-400 text-xs font-semibold px-2 py-1 rounded-full border border-orange-500/40">
            Local Pickup
          </div>
        )}
      </div>

      <div className="p-3 flex flex-col gap-1">
        <p
          className="font-semibold text-white text-sm leading-tight line-clamp-2 group-hover:text-orange-400 transition-colors"
          data-testid="listing-title"
        >
          {listing.title}
        </p>
        <div className="flex items-center justify-between gap-2 mt-1">
          <span className="text-orange-400 font-bold text-base" data-testid="listing-price">
            {formatPrice(listing.price_cents, listing.currency)}
          </span>
          <ConditionBadge condition={listing.condition} />
        </div>
        {listing.reverb_price_cents && listing.reverb_price_cents > listing.price_cents && (
          <p className="text-xs text-gray-500 line-through">
            {formatPrice(listing.reverb_price_cents, listing.currency)} on Reverb
          </p>
        )}
      </div>
    </Link>
  )
}
