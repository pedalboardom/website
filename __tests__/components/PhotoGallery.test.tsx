import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhotoGallery } from '@/components/PhotoGallery'
import type { ListingPhoto } from '@/lib/supabase'

const makePhoto = (n: number): ListingPhoto => ({
  full_url: `https://example.com/photo${n}.jpg`,
  thumb_url: `https://example.com/thumb${n}.jpg`,
  large_url: `https://example.com/large${n}.jpg`,
})

describe('PhotoGallery', () => {
  it('shows "No photos" when the array is empty', () => {
    render(<PhotoGallery photos={[]} title="Test Pedal" />)
    expect(screen.getByText('No photos')).toBeInTheDocument()
  })

  it('renders the first photo initially', () => {
    render(<PhotoGallery photos={[makePhoto(1), makePhoto(2)]} title="Test" />)
    const img = screen.getAllByRole('img')[0]
    expect(img).toHaveAttribute('alt', expect.stringContaining('photo 1'))
  })

  it('shows navigation arrows when there are multiple photos', () => {
    render(<PhotoGallery photos={[makePhoto(1), makePhoto(2)]} title="Test" />)
    expect(screen.getByTestId('prev-photo')).toBeInTheDocument()
    expect(screen.getByTestId('next-photo')).toBeInTheDocument()
  })

  it('does not show navigation arrows with a single photo', () => {
    render(<PhotoGallery photos={[makePhoto(1)]} title="Test" />)
    expect(screen.queryByTestId('prev-photo')).not.toBeInTheDocument()
  })

  it('advances to the next photo when the next button is clicked', async () => {
    const user = userEvent.setup()
    render(<PhotoGallery photos={[makePhoto(1), makePhoto(2)]} title="Test" />)
    await user.click(screen.getByTestId('next-photo'))
    const img = screen.getAllByRole('img')[0]
    expect(img).toHaveAttribute('alt', expect.stringContaining('photo 2'))
  })
})
