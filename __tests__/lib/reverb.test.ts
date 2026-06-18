import { mapReverbListing } from '@/lib/reverb'
import type { ReverbListing } from '@/lib/reverb'

const mockReverbListing: ReverbListing = {
  id: '12345',
  title: 'Boss DS-1 Distortion',
  make: 'Boss',
  model: 'DS-1',
  finish: 'Black',
  year: '1994',
  condition: { display_name: 'Excellent' },
  description: 'Classic distortion pedal in excellent condition.',
  price: { amount: '45.00', currency: 'USD' },
  photos: [
    {
      full: 'https://cdn.reverb.com/full.jpg',
      _links: {
        large_crop: { href: 'https://cdn.reverb.com/large.jpg' },
        small_crop: { href: 'https://cdn.reverb.com/small.jpg' },
      },
    },
  ],
  slug: 'boss-ds-1-distortion',
  _links: {
    web: { href: 'https://reverb.com/item/12345-boss-ds-1' },
  },
}

describe('mapReverbListing', () => {
  it('maps reverb_id from the listing id', () => {
    expect(mapReverbListing(mockReverbListing).reverb_id).toBe('12345')
  })

  it('converts price amount to cents', () => {
    expect(mapReverbListing(mockReverbListing).price_cents).toBe(4500)
  })

  it('sets reverb_price_cents equal to price_cents on import', () => {
    const mapped = mapReverbListing(mockReverbListing)
    expect(mapped.reverb_price_cents).toBe(mapped.price_cents)
  })

  it('maps condition display_name', () => {
    expect(mapReverbListing(mockReverbListing).condition).toBe('Excellent')
  })

  it('maps the reverb web URL', () => {
    expect(mapReverbListing(mockReverbListing).reverb_url).toBe(
      'https://reverb.com/item/12345-boss-ds-1'
    )
  })

  it('falls back to slug URL when _links.web is absent', () => {
    const listing = { ...mockReverbListing, _links: undefined }
    expect(mapReverbListing(listing).reverb_url).toBe(
      'https://reverb.com/item/boss-ds-1-distortion'
    )
  })

  it('maps photos to the expected shape', () => {
    const photos = mapReverbListing(mockReverbListing).photos
    expect(photos).toHaveLength(1)
    expect(photos[0].full_url).toBe('https://cdn.reverb.com/large.jpg')
    expect(photos[0].thumb_url).toBe('https://cdn.reverb.com/small.jpg')
  })

  it('sets status to active', () => {
    expect(mapReverbListing(mockReverbListing).status).toBe('active')
  })

  it('sets local_only to true', () => {
    expect(mapReverbListing(mockReverbListing).local_only).toBe(true)
  })

  it('handles decimal prices correctly (e.g. $49.99)', () => {
    const listing = { ...mockReverbListing, price: { amount: '49.99', currency: 'USD' } }
    expect(mapReverbListing(listing).price_cents).toBe(4999)
  })
})
