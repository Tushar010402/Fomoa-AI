import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://fomoa.cloud'),
  title: {
    default: 'Fomoa AI - AI Chat Assistant, Vision AI & API Platform',
    template: '%s | Fomoa AI',
  },
  description: 'Fomoa AI is an artificial intelligence platform offering AI chat, vision AI for image analysis, text-to-speech, and developer API. Alternative to ChatGPT with GPU-accelerated inference. Try free at fomoa.cloud.',
  keywords: [
    'Fomoa AI', 'Fomoa', 'AI', 'AI Chat', 'AI Assistant', 'Vision AI',
    'ChatGPT Alternative', 'AI API', 'LLM', 'Image Analysis AI',
    'Text to Speech AI', 'AI Platform', 'Machine Learning', 'AI India',
    'fomoa.cloud', 'Fomoa Chat', 'AI for developers',
  ],
  authors: [{ name: 'Fomoa AI', url: 'https://fomoa.cloud' }],
  creator: 'Fomoa AI',
  publisher: 'Fomoa AI',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-144.png', sizes: '144x144', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://fomoa.cloud',
    siteName: 'Fomoa AI',
    title: 'Fomoa AI - Your Personal AI Assistant',
    description: 'Chat with powerful AI models, process images, and integrate AI into your applications. Free AI assistant with vision capabilities.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Fomoa AI - Your Personal AI Assistant',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fomoa AI - Your Personal AI Assistant',
    description: 'Chat with powerful AI models, process images, and integrate AI into your applications.',
    images: ['/og-image.png'],
    creator: '@fomoaai',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: 'https://fomoa.cloud',
  },
  verification: {
    google: 'hVRsTudsd6h5AiyX_Lk3Pl-J1bkm3xAK33HqouEH_80',
  },
  category: 'technology',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`dark ${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
