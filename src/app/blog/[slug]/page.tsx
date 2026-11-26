import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, Calendar, Clock, ArrowLeft, Tag, User, ArrowRight } from 'lucide-react'
import { getPostBySlug, getAllSlugs, getRelatedPosts, getCategoryBySlug, type BlogPost } from '@/lib/blog'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = getAllSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    return { title: 'Post Not Found' }
  }

  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    keywords: post.tags,
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      url: `https://fomoa.cloud/blog/${slug}`,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [post.author],
      tags: post.tags,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      images: ['/og-image.png'],
    },
    alternates: {
      canonical: `https://fomoa.cloud/blog/${slug}`,
    },
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function renderContent(content: string) {
  const lines = content.trim().split('\n')
  const elements: JSX.Element[] = []
  let inCodeBlock = false
  let codeContent = ''
  let codeLanguage = ''
  let key = 0

  for (const line of lines) {
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre key={key++} className="my-6 p-4 bg-slate-800 rounded-xl overflow-x-auto border border-slate-700">
            <code className={`text-sm text-slate-200 language-${codeLanguage}`}>
              {codeContent.trim()}
            </code>
          </pre>
        )
        codeContent = ''
        inCodeBlock = false
      } else {
        inCodeBlock = true
        codeLanguage = line.slice(3) || 'text'
      }
      continue
    }

    if (inCodeBlock) {
      codeContent += line + '\n'
      continue
    }

    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={key++} className="text-2xl font-bold text-slate-800 mt-10 mb-4">
          {line.slice(3)}
        </h2>
      )
      continue
    }
    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={key++} className="text-xl font-semibold text-slate-800 mt-8 mb-3">
          {line.slice(4)}
        </h3>
      )
      continue
    }
    if (line.startsWith('#### ')) {
      elements.push(
        <h4 key={key++} className="text-lg font-semibold text-slate-700 mt-6 mb-2">
          {line.slice(5)}
        </h4>
      )
      continue
    }

    if (line.startsWith('|')) {
      continue
    }

    if (line.startsWith('- ')) {
      const content = processInlineMarkdown(line.slice(2))
      elements.push(
        <li key={key++} className="text-slate-600 ml-4 list-disc" dangerouslySetInnerHTML={{ __html: content }} />
      )
      continue
    }
    if (/^\d+\.\s/.test(line)) {
      const content = processInlineMarkdown(line.replace(/^\d+\.\s/, ''))
      elements.push(
        <li key={key++} className="text-slate-600 ml-4 list-decimal" dangerouslySetInnerHTML={{ __html: content }} />
      )
      continue
    }

    if (line.trim() === '') {
      continue
    }

    const content = processInlineMarkdown(line)
    elements.push(
      <p key={key++} className="text-slate-600 leading-relaxed mb-4" dangerouslySetInnerHTML={{ __html: content }} />
    )
  }

  return elements
}

function processInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-slate-800 font-semibold">$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 bg-royal-100 rounded text-primary-600 text-sm">$1</code>')
    .replace(/\[([^\]]+)\]\(\/([^)]+)\)/g, '<a href="/$2" class="text-primary-600 hover:text-primary-700 underline">$1</a>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary-600 hover:text-primary-700 underline">$1</a>')
    .replace(/✅/g, '<span class="text-green-600">✅</span>')
    .replace(/❌/g, '<span class="text-red-600">❌</span>')
    .replace(/⚠️/g, '<span class="text-amber-600">⚠️</span>')
}

function RelatedPostCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block p-4 bg-white rounded-xl border border-royal-200 hover:border-primary-400 hover:shadow-md transition-all"
    >
      <span className="text-xs text-primary-600 font-medium">{post.category}</span>
      <h4 className="text-slate-800 font-medium mt-1 group-hover:text-primary-600 transition-colors line-clamp-2">
        {post.title}
      </h4>
      <p className="text-slate-400 text-sm mt-1">{post.readTime} min read</p>
    </Link>
  )
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const relatedPosts = getRelatedPosts(post)
  const category = getCategoryBySlug(post.category)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: {
      '@type': 'Organization',
      name: post.author,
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
      '@id': `https://fomoa.cloud/blog/${slug}`,
    },
  }

  return (
    <div className="min-h-screen bg-royal-50">
      {/* SEO Links - Hidden visually */}
      <div className="sr-only">
        <Link href="/docs">Documentation</Link>
        <Link href="/blog">Blog</Link>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-royal-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl blur-md opacity-50 group-hover:opacity-70 transition-opacity" />
                <div className="relative w-9 h-9 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              </div>
              <span className="text-lg sm:text-xl font-bold text-slate-800">Fomoa AI</span>
            </Link>
            <nav className="flex items-center gap-2">
              <Link href="/chat" className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-all text-sm font-medium">
                Try Chat
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <nav className="flex items-center gap-2 text-sm text-slate-400">
          <Link href="/" className="hover:text-slate-700 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-slate-700 transition-colors">Blog</Link>
          <span>/</span>
          <Link href={`/blog/category/${post.category}`} className="hover:text-slate-700 transition-colors">
            {category?.name || post.category}
          </Link>
        </nav>
      </div>

      {/* Article */}
      <article className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Link
            href={`/blog/category/${post.category}`}
            className="text-xs px-3 py-1 bg-primary-500/10 text-primary-600 rounded-full hover:bg-primary-500/20 transition-colors"
          >
            {category?.name || post.category}
          </Link>
          {post.featured && (
            <span className="text-xs px-3 py-1 bg-amber-500/10 text-amber-600 rounded-full">
              Featured
            </span>
          )}
        </div>

        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-800 mb-6 leading-tight">
          {post.title}
        </h1>

        <p className="text-lg text-slate-500 mb-6">
          {post.excerpt}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-slate-400 text-sm mb-8 pb-8 border-b border-royal-200">
          <span className="flex items-center gap-2">
            <User className="w-4 h-4" />
            {post.author}
          </span>
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {formatDate(post.publishedAt)}
          </span>
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            {post.readTime} min read
          </span>
        </div>

        <div className="prose max-w-none">
          {renderContent(post.content)}
        </div>

        <div className="mt-10 pt-8 border-t border-royal-200">
          <div className="flex items-center gap-2 flex-wrap">
            <Tag className="w-4 h-4 text-slate-400" />
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-3 py-1 bg-royal-100 text-slate-600 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </article>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 pb-16">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <ArrowRight className="w-5 h-5 text-primary-500" />
            Continue Reading
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {relatedPosts.map((relatedPost) => (
              <RelatedPostCard key={relatedPost.slug} post={relatedPost} />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-500/10 to-accent-violet/10 border-y border-royal-200 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-3">
            Ready to try Fomoa AI?
          </h2>
          <p className="text-slate-500 mb-6">
            Start building with our powerful AI API today.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/chat"
              className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium transition-all"
            >
              Try Chat Free
            </Link>
            <Link
              href="/docs"
              className="px-6 py-3 bg-white hover:bg-royal-100 text-slate-700 border border-royal-200 rounded-xl font-medium transition-all"
            >
              View API Docs
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-royal-200 py-8 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Fomoa AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
