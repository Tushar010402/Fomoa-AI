'use client'

interface OrganizationSchemaProps {
  name?: string
  url?: string
  logo?: string
  description?: string
}

interface ProductSchemaProps {
  name: string
  description: string
  image?: string
  brand?: string
  offers?: {
    price: string
    priceCurrency: string
  }
}

interface ArticleSchemaProps {
  title: string
  description: string
  image?: string
  datePublished: string
  dateModified?: string
  author?: string
  url: string
}

interface FAQSchemaProps {
  questions: Array<{
    question: string
    answer: string
  }>
}

interface BreadcrumbSchemaProps {
  items: Array<{
    name: string
    url: string
  }>
}

export function OrganizationSchema({
  name = 'Fomoa AI',
  url = 'https://fomoa.cloud',
  logo = 'https://fomoa.cloud/icon-512.png',
  description = 'Fomoa AI is an artificial intelligence platform providing AI chat, vision AI, text-to-speech, and API services. Built for developers and businesses seeking powerful AI capabilities.',
}: OrganizationSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://fomoa.cloud/#organization',
    name,
    alternateName: ['Fomoa', 'FomoaAI', 'Fomoa Cloud'],
    url,
    logo: {
      '@type': 'ImageObject',
      url: logo,
      width: 512,
      height: 512,
    },
    description,
    foundingDate: '2024',
    slogan: 'Your Personal AI Assistant',
    knowsAbout: [
      'Artificial Intelligence',
      'Large Language Models',
      'AI Chat',
      'Vision AI',
      'Text to Speech',
      'AI API',
      'Machine Learning',
    ],
    sameAs: [
      'https://www.wikidata.org/wiki/Q137791828',
      'https://x.com/fomoaai',
      'https://twitter.com/fomoaai',
    ],
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'Wikidata',
      value: 'Q137791828',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      availableLanguage: ['English', 'Hindi'],
    },
    areaServed: 'Worldwide',
    serviceType: 'AI Platform',
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function ProductSchema({
  name,
  description,
  image = 'https://fomoa.cloud/og-image.png',
  brand = 'Fomoa AI',
  offers,
}: ProductSchemaProps) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    description,
    image,
    applicationCategory: 'AI Assistant',
    operatingSystem: 'Web',
    brand: {
      '@type': 'Brand',
      name: brand,
    },
  }

  if (offers) {
    schema.offers = {
      '@type': 'Offer',
      price: offers.price,
      priceCurrency: offers.priceCurrency,
    }
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function ArticleSchema({
  title,
  description,
  image = 'https://fomoa.cloud/og-blog.png',
  datePublished,
  dateModified,
  author = 'Fomoa AI Team',
  url,
}: ArticleSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    image,
    datePublished,
    dateModified: dateModified || datePublished,
    author: {
      '@type': 'Organization',
      name: author,
      url: 'https://fomoa.cloud',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Fomoa AI',
      logo: {
        '@type': 'ImageObject',
        url: 'https://fomoa.cloud/icon.svg',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function FAQSchema({ questions }: FAQSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: q.answer,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function BreadcrumbSchema({ items }: BreadcrumbSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function WebsiteSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://fomoa.cloud/#website',
    name: 'Fomoa AI',
    alternateName: 'Fomoa',
    url: 'https://fomoa.cloud',
    description: 'Fomoa AI - Your Personal AI Assistant for chat, vision analysis, code generation, and API integration. Powered by advanced language models.',
    publisher: {
      '@id': 'https://fomoa.cloud/#organization',
    },
    inLanguage: 'en-US',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://fomoa.cloud/chat?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function SoftwareAppSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': 'https://fomoa.cloud/#software',
    name: 'Fomoa AI',
    alternateName: ['Fomoa', 'Fomoa Chat', 'Fomoa API'],
    description: 'Fomoa AI is an artificial intelligence platform offering AI chat assistant, vision AI for image analysis, text-to-speech, voice input, and a developer API. Alternative to ChatGPT with GPU-accelerated inference.',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'AI Assistant',
    operatingSystem: 'Web Browser',
    url: 'https://fomoa.cloud',
    screenshot: 'https://fomoa.cloud/og-image.png',
    featureList: [
      'AI Chat with multiple language models',
      'Vision AI - Image analysis and understanding',
      'Text-to-Speech (TTS)',
      'Voice input support',
      'Developer API with OpenAI compatibility',
      'GPU-accelerated inference (NVIDIA T4)',
      'Hindi language support',
      'Code generation and Vibe IDE',
    ],
    offers: {
      '@type': 'Offer',
      price: '49',
      priceCurrency: 'INR',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: '49',
        priceCurrency: 'INR',
        unitText: 'per million tokens',
      },
    },
    provider: {
      '@id': 'https://fomoa.cloud/#organization',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '150',
      bestRating: '5',
      worstRating: '1',
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
