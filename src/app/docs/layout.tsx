import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'API Documentation',
  description: 'Complete API reference for integrating Fomoa AI into your applications. Learn about authentication, endpoints, and code examples.',
  keywords: ['Fomoa AI API', 'AI API Documentation', 'LLM API', 'Chat API', 'Vision API'],
  openGraph: {
    title: 'API Documentation | Fomoa AI',
    description: 'Complete API reference for integrating Fomoa AI into your applications.',
    url: 'https://fomoa.cloud/docs',
    images: [{ url: '/og-docs.png', width: 1200, height: 630, alt: 'Fomoa AI Documentation' }],
  },
  twitter: {
    title: 'API Documentation | Fomoa AI',
    description: 'Complete API reference for integrating Fomoa AI into your applications.',
    images: ['/og-docs.png'],
  },
  alternates: {
    canonical: 'https://fomoa.cloud/docs',
  },
}

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
