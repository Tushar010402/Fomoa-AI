import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Fomoa AI - Your Personal AI Assistant',
    short_name: 'Fomoa AI',
    description: 'Chat with powerful AI models, process images, and integrate AI into your applications with our API.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0a0a',
    theme_color: '#6366f1',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon-48.png',
        sizes: '48x48',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-96.png',
        sizes: '96x96',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-144.png',
        sizes: '144x144',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    categories: ['productivity', 'utilities', 'developer tools'],
    screenshots: [],
    shortcuts: [
      {
        name: 'Chat',
        short_name: 'Chat',
        url: '/chat',
        description: 'Start chatting with AI',
      },
      {
        name: 'API Docs',
        short_name: 'Docs',
        url: '/docs',
        description: 'View API documentation',
      },
    ],
  }
}
