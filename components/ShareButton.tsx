'use client'

export function ShareButton({ title, url }: { title: string; url: string }) {
  async function share() {
    if (navigator.share) {
      await navigator.share({ title, url })
    } else {
      await navigator.clipboard.writeText(url)
      alert('Link copied to clipboard!')
    }
  }

  return (
    <button
      onClick={share}
      className="text-sm text-gray-500 hover:text-gray-300 transition-colors text-left"
    >
      Share this listing ↗
    </button>
  )
}
