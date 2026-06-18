'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import type { Listing } from '@/lib/supabase'
import { AdminListingForm } from '@/components/AdminListingForm'
import { useRouter } from 'next/navigation'

type SyncResult = { new: number; updated: number; skipped: number; error?: string }

export default function AdminPage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Listing | null | 'new'>(null)
  const [syncing, setSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const loadListings = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false })
    setListings((data ?? []) as Listing[])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    loadListings()
  }, [loadListings])

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  async function handleSync() {
    setSyncing(true)
    setSyncResult(null)
    try {
      const res = await fetch('/api/sync-reverb', { method: 'POST' })
      const result = await res.json()
      setSyncResult(result)
      await loadListings()
    } catch {
      setSyncResult({ new: 0, updated: 0, skipped: 0, error: 'Sync failed' })
    } finally {
      setSyncing(false)
    }
  }

  async function handleSave(data: Partial<Listing>) {
    if (editing === 'new') {
      await supabase.from('listings').insert([data])
    } else if (editing) {
      await supabase.from('listings').update(data).eq('id', editing.id)
    }
    setEditing(null)
    await loadListings()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this listing? This cannot be undone.')) return
    await supabase.from('listings').delete().eq('id', id)
    await loadListings()
  }

  async function handleStatusChange(id: string, status: Listing['status']) {
    await supabase.from('listings').update({ status }).eq('id', id)
    await loadListings()
  }

  if (editing !== null) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button
          onClick={() => setEditing(null)}
          className="text-gray-400 hover:text-white text-sm mb-6 transition-colors"
        >
          ← Back to Listings
        </button>
        <h1 className="text-xl font-bold text-white mb-6">
          {editing === 'new' ? 'New Listing' : `Edit: ${editing.title}`}
        </h1>
        <AdminListingForm
          listing={editing === 'new' ? null : editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">
          Pedal<span className="text-orange-500">boardom</span>{' '}
          <span className="text-gray-400 font-normal text-lg">Admin</span>
        </h1>
        <div className="flex gap-3">
          <button
            onClick={handleSync}
            disabled={syncing}
            className="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white text-sm px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            {syncing ? (
              <>
                <span className="animate-spin">⟳</span> Syncing…
              </>
            ) : (
              '⟳ Sync from Reverb'
            )}
          </button>
          <button
            onClick={() => setEditing('new')}
            className="bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            + New Listing
          </button>
          <button
            onClick={handleSignOut}
            className="text-gray-500 hover:text-gray-300 text-sm px-3 py-2 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      {syncResult && (
        <div
          className={`mb-6 px-4 py-3 rounded-lg text-sm ${
            syncResult.error
              ? 'bg-red-900/50 border border-red-500 text-red-300'
              : 'bg-emerald-900/50 border border-emerald-500 text-emerald-300'
          }`}
        >
          {syncResult.error
            ? `Sync error: ${syncResult.error}`
            : `Sync complete — ${syncResult.new} new, ${syncResult.updated} updated, ${syncResult.skipped} unchanged`}
        </div>
      )}

      {loading ? (
        <div className="text-gray-500 text-center py-16">Loading…</div>
      ) : listings.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="mb-3">No listings yet.</p>
          <button
            onClick={() => setEditing('new')}
            className="text-orange-400 hover:underline"
          >
            Create your first listing
          </button>{' '}
          or{' '}
          <button onClick={handleSync} className="text-orange-400 hover:underline">
            sync from Reverb
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-white/10">
                <th className="pb-3 pr-4 font-medium">Title</th>
                <th className="pb-3 pr-4 font-medium">Price</th>
                <th className="pb-3 pr-4 font-medium">Condition</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 pr-4 font-medium">Source</th>
                <th className="pb-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="py-3 pr-4">
                    <span className="text-white font-medium">{l.title}</span>
                    {l.make && (
                      <span className="text-gray-500 ml-2 text-xs">{l.make}</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-orange-400 font-semibold">
                    ${(l.price_cents / 100).toFixed(0)}
                  </td>
                  <td className="py-3 pr-4 text-gray-400">{l.condition ?? '—'}</td>
                  <td className="py-3 pr-4">
                    <select
                      value={l.status}
                      onChange={(e) =>
                        handleStatusChange(l.id, e.target.value as Listing['status'])
                      }
                      className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300"
                    >
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                      <option value="sold">Sold</option>
                    </select>
                  </td>
                  <td className="py-3 pr-4 text-gray-600 text-xs">
                    {l.reverb_id ? (
                      <a
                        href={l.reverb_url ?? '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline"
                      >
                        Reverb
                      </a>
                    ) : (
                      'Manual'
                    )}
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditing(l)}
                        className="text-gray-400 hover:text-white transition-colors text-xs"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(l.id)}
                        className="text-gray-600 hover:text-red-400 transition-colors text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
