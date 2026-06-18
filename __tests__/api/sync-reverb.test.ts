/**
 * @jest-environment node
 */
import { POST } from '@/app/api/sync-reverb/route'

// Mock the Supabase service client
jest.mock('@/lib/supabase', () => ({
  createServiceClient: jest.fn(),
}))

// Mock the Reverb fetch helpers
jest.mock('@/lib/reverb', () => ({
  fetchAllReverbListings: jest.fn(),
  mapReverbListing: jest.requireActual('@/lib/reverb').mapReverbListing,
}))

import { createServiceClient } from '@/lib/supabase'
import { fetchAllReverbListings } from '@/lib/reverb'

const mockFetch = fetchAllReverbListings as jest.MockedFunction<typeof fetchAllReverbListings>
const mockCreateClient = createServiceClient as jest.MockedFunction<typeof createServiceClient>

function makeSupabaseMock(existing: { id: string; price_cents: number } | null) {
  const single = jest.fn().mockResolvedValue({ data: existing })
  const update = jest.fn(() => ({ eq: jest.fn().mockResolvedValue({ error: null }) }))
  const insert = jest.fn().mockResolvedValue({ error: null })
  const select = jest.fn(() => ({ eq: jest.fn(() => ({ single })) }))
  const from = jest.fn(() => ({ select, insert, update }))
  return { from } as unknown as ReturnType<typeof createServiceClient>
}

const mockReverbListing = {
  id: '12345',
  title: 'Boss DS-1',
  make: 'Boss',
  model: 'DS-1',
  finish: 'Black',
  year: '1994',
  condition: { display_name: 'Excellent' },
  description: 'Test',
  price: { amount: '45.00', currency: 'USD' },
  photos: [],
  slug: 'boss-ds-1',
  _links: { web: { href: 'https://reverb.com/item/123' } },
}

describe('POST /api/sync-reverb', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv, REVERB_PERSONAL_TOKEN: 'test-token' }
  })

  afterEach(() => {
    process.env = originalEnv
    jest.clearAllMocks()
  })

  it('returns 500 when REVERB_PERSONAL_TOKEN is missing', async () => {
    delete process.env.REVERB_PERSONAL_TOKEN
    const res = await POST()
    expect(res.status).toBe(500)
  })

  it('creates a new listing when reverb_id does not exist in DB', async () => {
    mockFetch.mockResolvedValue([mockReverbListing])
    const mock = makeSupabaseMock(null)
    mockCreateClient.mockReturnValue(mock)

    const res = await POST()
    const body = await res.json()

    expect(body.new).toBe(1)
    expect(body.updated).toBe(0)
  })

  it('updates an existing listing when reverb_id already exists', async () => {
    mockFetch.mockResolvedValue([mockReverbListing])
    const mock = makeSupabaseMock({ id: 'existing-uuid', price_cents: 4500 })
    mockCreateClient.mockReturnValue(mock)

    const res = await POST()
    const body = await res.json()

    expect(body.updated).toBe(1)
    expect(body.new).toBe(0)
  })

  it('preserves manually overridden local price on update', async () => {
    mockFetch.mockResolvedValue([mockReverbListing])
    // existing price (3500) differs from Reverb price (4500) — manual override
    const mock = makeSupabaseMock({ id: 'existing-uuid', price_cents: 3500 })
    const updateMock = jest.fn(() => ({
      eq: jest.fn().mockResolvedValue({ error: null }),
    }))
    ;(mock.from as jest.Mock).mockReturnValue({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn().mockResolvedValue({
            data: { id: 'existing-uuid', price_cents: 3500 },
          }),
        })),
      })),
      update: updateMock,
      insert: jest.fn(),
    })
    mockCreateClient.mockReturnValue(mock)

    await POST()

    const updateCall = updateMock.mock.calls[0][0]
    expect(updateCall.price_cents).toBe(3500)
  })
})
