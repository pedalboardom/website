import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Pedalboardom — Guitar Gear Tools & Projects',
  description:
    'A collection of guitar pedal tools: Elo rankings, tier lists, local gear sales, and more.',
  openGraph: {
    title: 'Pedalboardom',
    description: 'Guitar gear tools and projects',
    url: 'https://pedalboardom.com',
  },
}

const PROJECTS = [
  {
    name: 'Shop',
    tagline: 'Buy pedals at local-pickup prices',
    href: 'https://shop.pedalboardom.com',
    gradient: 'from-orange-600 to-orange-400',
    icon: '🎸',
    description:
      'Guitar pedals and gear for local pickup — the same listings as Reverb, priced for local buyers.',
  },
  {
    name: 'Pedelo',
    tagline: 'Elo ranking for guitar pedals',
    href: 'https://pedelo.vercel.app',
    gradient: 'from-blue-600 to-blue-400',
    icon: '🏆',
    description:
      'Vote head-to-head to build a crowd-sourced Elo ranking of thousands of guitar pedals.',
  },
  {
    name: 'PRanker',
    tagline: 'Build & share pedal tier lists',
    href: 'https://pranker.pedalboardom.com',
    gradient: 'from-purple-600 to-purple-400',
    icon: '📊',
    description:
      'Drag-and-drop tier ranking for guitar pedals. Build your list, export as an image, share via URL.',
  },
]

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-16">
      <div className="max-w-4xl w-full">
        <header className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-3">
            Pedal<span className="text-orange-500">boardom</span>
          </h1>
          <p className="text-gray-400 text-lg">Guitar gear tools and projects</p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROJECTS.map((p) => (
            <Link
              key={p.name}
              href={p.href}
              className="group relative rounded-2xl border border-white/10 bg-gray-900 hover:border-white/20 transition-all hover:-translate-y-1 overflow-hidden"
            >
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${p.gradient}`} />
              <div className="p-6">
                <div className="text-3xl mb-3">{p.icon}</div>
                <h2 className="text-xl font-bold text-white mb-1">{p.name}</h2>
                <p className="text-orange-400 text-sm font-medium mb-3">{p.tagline}</p>
                <p className="text-gray-400 text-sm leading-relaxed">{p.description}</p>
              </div>
              <div className="px-6 pb-5">
                <span className="text-xs text-gray-500 group-hover:text-gray-300 transition-colors">
                  Visit →
                </span>
              </div>
            </Link>
          ))}
        </div>

        <footer className="text-center mt-16 text-gray-600 text-sm">
          pedalboardom.com
        </footer>
      </div>
    </main>
  )
}
