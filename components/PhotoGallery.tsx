'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { ListingPhoto } from '@/lib/supabase'

export function PhotoGallery({ photos, title }: { photos: ListingPhoto[]; title: string }) {
  const [current, setCurrent] = useState(0)

  if (!photos.length) {
    return (
      <div className="aspect-square bg-gray-800 rounded-xl flex items-center justify-center text-gray-600">
        No photos
      </div>
    )
  }

  const prev = () => setCurrent((c) => (c - 1 + photos.length) % photos.length)
  const next = () => setCurrent((c) => (c + 1) % photos.length)

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-800">
        <Image
          src={photos[current].full_url || photos[current].large_url}
          alt={`${title} — photo ${current + 1}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-contain"
          priority={current === 0}
        />
        {photos.length > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Previous photo"
              data-testid="prev-photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full w-9 h-9 flex items-center justify-center transition-colors"
            >
              ‹
            </button>
            <button
              onClick={next}
              aria-label="Next photo"
              data-testid="next-photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full w-9 h-9 flex items-center justify-center transition-colors"
            >
              ›
            </button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {photos.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  aria-label={`Go to photo ${i + 1}`}
                  className={`w-2 h-2 rounded-full transition-colors ${i === current ? 'bg-orange-500' : 'bg-white/40'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                i === current ? 'border-orange-500' : 'border-transparent'
              }`}
            >
              <Image
                src={p.thumb_url || p.full_url}
                alt={`${title} thumbnail ${i + 1}`}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
