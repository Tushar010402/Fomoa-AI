import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Vibe IDE - AI-Powered Code Editor',
  description: 'Browser-based IDE with AI assistance. Code, run, and collaborate in real-time with intelligent AI suggestions.',
  keywords: ['AI IDE', 'Online Code Editor', 'AI Coding', 'Browser IDE', 'Fomoa Vibe'],
  openGraph: {
    title: 'Vibe IDE - AI-Powered Code Editor | Fomoa AI',
    description: 'Browser-based IDE with AI assistance. Code, run, and collaborate in real-time.',
    url: 'https://fomoa.cloud/vibe',
    images: [{ url: '/og-vibe.png', width: 1200, height: 630, alt: 'Fomoa Vibe IDE' }],
  },
  twitter: {
    title: 'Vibe IDE - AI-Powered Code Editor',
    description: 'Browser-based IDE with AI assistance. Code, run, and collaborate in real-time.',
    images: ['/og-vibe.png'],
  },
  alternates: {
    canonical: 'https://fomoa.cloud/vibe',
  },
}

export default function VibeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
