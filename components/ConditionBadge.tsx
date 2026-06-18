'use client'

const COLORS: Record<string, string> = {
  Mint: 'bg-emerald-500 text-white',
  Excellent: 'bg-blue-500 text-white',
  'Very Good': 'bg-indigo-500 text-white',
  Good: 'bg-yellow-500 text-gray-900',
  Fair: 'bg-orange-500 text-white',
  Poor: 'bg-red-600 text-white',
}

export function ConditionBadge({ condition }: { condition: string | null }) {
  if (!condition) return null
  const color = COLORS[condition] ?? 'bg-gray-600 text-white'
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${color}`}
      data-testid="condition-badge"
    >
      {condition}
    </span>
  )
}
