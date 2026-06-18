import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pedalboardom',
  description: 'Guitar gear tools and projects',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  )
}
