'use client'

import dynamic from 'next/dynamic'

// Disable SSR — admin panel requires browser-side auth state
const AdminClient = dynamic(() => import('./AdminClient'), { ssr: false })

export default function AdminPage() {
  return <AdminClient />
}
