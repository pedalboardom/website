'use client'

import { useState } from 'react'
import type { Listing } from '@/lib/supabase'

type FormData = {
  title: string
  make: string
  model: string
  year: string
  finish: string
  condition: string
  description: string
  price_cents: string
  reverb_price_cents: string
  reverb_url: string
  status: 'active' | 'sold' | 'draft'
  local_only: boolean
  photos_json: string
}

const CONDITIONS = ['Mint', 'Excellent', 'Very Good', 'Good', 'Fair', 'Poor']

function toFormData(l: Listing | null): FormData {
  return {
    title: l?.title ?? '',
    make: l?.make ?? '',
    model: l?.model ?? '',
    year: l?.year ?? '',
    finish: l?.finish ?? '',
    condition: l?.condition ?? 'Excellent',
    description: l?.description ?? '',
    price_cents: l ? String(l.price_cents / 100) : '',
    reverb_price_cents: l?.reverb_price_cents ? String(l.reverb_price_cents / 100) : '',
    reverb_url: l?.reverb_url ?? '',
    status: l?.status ?? 'active',
    local_only: l?.local_only ?? true,
    photos_json: l?.photos ? JSON.stringify(l.photos, null, 2) : '[]',
  }
}

export function AdminListingForm({
  listing,
  onSave,
  onCancel,
}: {
  listing: Listing | null
  onSave: (data: Partial<Listing>) => Promise<void>
  onCancel: () => void
}) {
  const [form, setForm] = useState<FormData>(toFormData(listing))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set(field: keyof FormData, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      let photos
      try {
        photos = JSON.parse(form.photos_json)
      } catch {
        throw new Error('Photos JSON is invalid — check the format')
      }
      await onSave({
        title: form.title,
        make: form.make || null,
        model: form.model || null,
        year: form.year || null,
        finish: form.finish || null,
        condition: form.condition || null,
        description: form.description || null,
        price_cents: Math.round(parseFloat(form.price_cents) * 100),
        reverb_price_cents: form.reverb_price_cents
          ? Math.round(parseFloat(form.reverb_price_cents) * 100)
          : null,
        reverb_url: form.reverb_url || null,
        status: form.status,
        local_only: form.local_only,
        photos,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-2xl">
      {error && (
        <div className="bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <Field label="Title *" required>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          className="input"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Make">
          <input
            type="text"
            value={form.make}
            onChange={(e) => set('make', e.target.value)}
            className="input"
            placeholder="e.g. Boss"
          />
        </Field>
        <Field label="Model">
          <input
            type="text"
            value={form.model}
            onChange={(e) => set('model', e.target.value)}
            className="input"
            placeholder="e.g. DS-1"
          />
        </Field>
        <Field label="Year">
          <input
            type="text"
            value={form.year}
            onChange={(e) => set('year', e.target.value)}
            className="input"
            placeholder="e.g. 1994"
          />
        </Field>
        <Field label="Finish">
          <input
            type="text"
            value={form.finish}
            onChange={(e) => set('finish', e.target.value)}
            className="input"
            placeholder="e.g. Black"
          />
        </Field>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Local Price ($) *" required>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            value={form.price_cents}
            onChange={(e) => set('price_cents', e.target.value)}
            className="input"
            placeholder="45.00"
          />
        </Field>
        <Field label="Reverb Price ($)">
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.reverb_price_cents}
            onChange={(e) => set('reverb_price_cents', e.target.value)}
            className="input"
            placeholder="60.00"
          />
        </Field>
        <Field label="Condition">
          <select
            value={form.condition}
            onChange={(e) => set('condition', e.target.value)}
            className="input"
          >
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Description">
        <textarea
          rows={6}
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          className="input resize-y"
        />
      </Field>

      <Field label="Reverb URL">
        <input
          type="url"
          value={form.reverb_url}
          onChange={(e) => set('reverb_url', e.target.value)}
          className="input"
          placeholder="https://reverb.com/item/..."
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Status">
          <select
            value={form.status}
            onChange={(e) => set('status', e.target.value as FormData['status'])}
            className="input"
          >
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="sold">Sold</option>
          </select>
        </Field>
        <Field label="">
          <label className="flex items-center gap-2 text-sm text-gray-300 mt-6">
            <input
              type="checkbox"
              checked={form.local_only}
              onChange={(e) => set('local_only', e.target.checked)}
              className="w-4 h-4 rounded"
            />
            Local Pickup Only
          </label>
        </Field>
      </div>

      <Field
        label="Photos JSON"
        hint='Array of {full_url, thumb_url, large_url}. Auto-filled by Reverb sync.'
      >
        <textarea
          rows={4}
          value={form.photos_json}
          onChange={(e) => set('photos_json', e.target.value)}
          className="input font-mono text-xs resize-y"
        />
      </Field>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-lg transition-colors"
        >
          {saving ? 'Saving…' : listing ? 'Save Changes' : 'Create Listing'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-700 hover:bg-gray-600 text-white px-5 py-2 rounded-lg transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-sm text-gray-400">
          {label}
          {required && <span className="text-orange-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {hint && <p className="text-xs text-gray-600">{hint}</p>}
    </div>
  )
}
