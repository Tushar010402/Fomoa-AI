import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/_next/',
          '/dashboard',
          '/chat',
        ],
      },
    ],
    sitemap: 'https://fomoa.cloud/sitemap.xml',
  }
}
