import { toProductSchema } from '@/lib/schema'
import type { Listing } from '@/lib/supabase'

const activeListing: Listing = {
  id: 'abc-123',
  reverb_id: '12345',
  title: 'Boss DS-1',
  make: 'Boss',
  model: 'DS-1',
  year: '1994',
  finish: 'Black',
  condition: 'Excellent',
  description: 'Great pedal',
  price_cents: 4500,
  reverb_price_cents: 6000,
  currency: 'USD',
  photos: [
    {
      full_url: 'https://example.com/photo.jpg',
      thumb_url: 'https://example.com/thumb.jpg',
      large_url: 'https://example.com/large.jpg',
    },
  ],
  reverb_url: 'https://reverb.com/item/12345',
  status: 'active',
  local_only: true,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
}

describe('toProductSchema', () => {
  it('sets @type to Product', () => {
    expect(toProductSchema(activeListing)['@type']).toBe('Product')
  })

  it('sets the product name', () => {
    expect(toProductSchema(activeListing).name).toBe('Boss DS-1')
  })

  it('sets price from price_cents', () => {
    expect(toProductSchema(activeListing).offers.price).toBe('45.00')
  })

  it('sets InStock availability for active listings', () => {
    expect(toProductSchema(activeListing).offers.availability).toBe(
      'https://schema.org/InStock'
    )
  })

  it('sets SoldOut availability for sold listings', () => {
    const sold = { ...activeListing, status: 'sold' as const }
    expect(toProductSchema(sold).offers.availability).toBe(
      'https://schema.org/SoldOut'
    )
  })

  it('sets UsedCondition for Excellent', () => {
    expect(toProductSchema(activeListing).offers.itemCondition).toBe(
      'https://schema.org/UsedCondition'
    )
  })

  it('sets NewCondition for Mint', () => {
    const mint = { ...activeListing, condition: 'Mint' }
    expect(toProductSchema(mint).offers.itemCondition).toBe(
      'https://schema.org/NewCondition'
    )
  })

  it('includes the canonical listing URL', () => {
    expect(toProductSchema(activeListing).offers.url).toContain('abc-123')
  })

  it('maps photos to image array', () => {
    expect(toProductSchema(activeListing).image).toContain(
      'https://example.com/photo.jpg'
    )
  })

  it('sets the brand name', () => {
    expect(toProductSchema(activeListing).brand).toEqual({
      '@type': 'Brand',
      name: 'Boss',
    })
  })
})
