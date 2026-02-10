import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Guides, tutorials, and insights about AI, machine learning, and building intelligent applications with Fomoa AI.',
  keywords: ['AI Blog', 'Machine Learning', 'AI Tutorials', 'LLM Guide', 'AI Development', 'Fomoa AI'],
  openGraph: {
    title: 'Blog | Fomoa AI',
    description: 'Guides, tutorials, and insights about AI and building intelligent applications.',
    url: 'https://fomoa.cloud/blog',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Fomoa AI Blog' }],
  },
  twitter: {
    title: 'Blog | Fomoa AI',
    description: 'Guides, tutorials, and insights about AI and building intelligent applications.',
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: 'https://fomoa.cloud/blog',
  },
}

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
