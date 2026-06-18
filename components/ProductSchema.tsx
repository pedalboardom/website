import type { Listing } from '@/lib/supabase'
import { toProductSchema } from '@/lib/schema'

export function ProductSchema({ listing }: { listing: Listing }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(toProductSchema(listing)),
      }}
    />
  )
}
