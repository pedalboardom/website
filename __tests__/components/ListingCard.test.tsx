import { render, screen } from '@testing-library/react'
import { ListingCard } from '@/components/ListingCard'
import type { Listing } from '@/lib/supabase'

const baseListing: Listing = {
  id: 'test-id',
  reverb_id: null,
  title: 'Boss DS-1 Distortion',
  make: 'Boss',
  model: 'DS-1',
  year: '1994',
  finish: 'Black',
  condition: 'Excellent',
  description: 'Great pedal',
  price_cents: 4500,
  reverb_price_cents: null,
  currency: 'USD',
  photos: [],
  reverb_url: null,
  status: 'active',
  local_only: true,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
}

describe('ListingCard', () => {
  it('renders the listing title', () => {
    render(<ListingCard listing={baseListing} />)
    expect(screen.getByTestId('listing-title')).toHaveTextContent('Boss DS-1 Distortion')
  })

  it('renders the formatted price', () => {
    render(<ListingCard listing={baseListing} />)
    expect(screen.getByTestId('listing-price')).toHaveTextContent('$45')
  })

  it('shows the SOLD overlay when status is sold', () => {
    render(<ListingCard listing={{ ...baseListing, status: 'sold' }} />)
    expect(screen.getByTestId('sold-overlay')).toBeInTheDocument()
  })

  it('does not show the SOLD overlay for active listings', () => {
    render(<ListingCard listing={baseListing} />)
    expect(screen.queryByTestId('sold-overlay')).not.toBeInTheDocument()
  })

  it('shows savings badge when reverb price is higher', () => {
    render(
      <ListingCard listing={{ ...baseListing, reverb_price_cents: 6000 }} />
    )
    expect(screen.getByText(/Save \d+%/)).toBeInTheDocument()
  })

  it('does not show savings badge when no reverb price', () => {
    render(<ListingCard listing={baseListing} />)
    expect(screen.queryByText(/Save \d+%/)).not.toBeInTheDocument()
  })
})
