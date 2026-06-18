import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'
import { fetchAllReverbListings, mapReverbListing } from '@/lib/reverb'

export async function POST() {
  const token = process.env.REVERB_PERSONAL_TOKEN
  if (!token) {
    return NextResponse.json(
      { error: 'REVERB_PERSONAL_TOKEN not configured' },
      { status: 500 }
    )
  }

  let reverbListings
  try {
    reverbListings = await fetchAllReverbListings(token)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 502 })
  }

  const supabase = createServiceClient()
  let created = 0
  let updated = 0
  let skipped = 0

  for (const reverbListing of reverbListings) {
    const mapped = mapReverbListing(reverbListing)

    const { data: existing } = await supabase
      .from('listings')
      .select('id, price_cents')
      .eq('reverb_id', mapped.reverb_id)
      .single()

    if (!existing) {
      await supabase.from('listings').insert([mapped])
      created++
    } else {
      // Preserve manually overridden local price — only update if still matching reverb price
      const priceOverridden = existing.price_cents !== mapped.reverb_price_cents
      const updateData = {
        ...mapped,
        price_cents: priceOverridden ? existing.price_cents : mapped.price_cents,
      }
      const { error } = await supabase
        .from('listings')
        .update(updateData)
        .eq('id', existing.id)
      if (!error) updated++
      else skipped++
    }
  }

  return NextResponse.json({ new: created, updated, skipped })
}
