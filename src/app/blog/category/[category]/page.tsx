import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, Calendar, Clock, ArrowRight, ArrowLeft } from 'lucide-react'
import { getPostsByCategory, getCategoryBySlug, categories, type BlogPost } from '@/lib/blog'

interface PageProps {
  params: Promise<{ category: string }>
}

export async function generateStaticParams() {
  return categories.map((cat) => ({ category: cat.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: categorySlug } = await params
  const category = getCategoryBySlug(categorySlug)

  if (!category) {
    return { title: 'Category Not Found' }
  }

  return {
    title: `${category.name} - Blog`,
    description: category.description,
    openGraph: {
      title: `${category.name} | Fomoa AI Blog`,
      description: category.description,
      url: `https://fomoa.cloud/blog/category/${categorySlug}`,
    },
    alternates: {
      canonical: `https://fomoa.cloud/blog/category/${categorySlug}`,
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

function PostCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block bg-white/80 backdrop-blur-sm rounded-2xl border border-royal-200 overflow-hidden hover:border-primary-400 hover:shadow-lg transition-all duration-300"
    >
      <div className="p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
          {post.title}
        </h2>
        <p className="text-slate-500 text-sm mb-4 line-clamp-2">
          {post.excerpt}
        </p>
        <div className="flex items-center justify-between text-slate-400 text-sm">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {formatDate(post.publishedAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {post.readTime} min
            </span>
          </div>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-primary-500 opacity-0 group-hover:opacity-100" />
        </div>
      </div>
    </Link>
  )
}

export default async function CategoryPage({ params }: PageProps) {
  const { category: categorySlug } = await params
  const category = getCategoryBySlug(categorySlug)

  if (!category) {
    notFound()
  }

  const posts = getPostsByCategory(categorySlug)

  return (
    <div className="min-h-screen bg-royal-50">
      {/* SEO Links - Hidden visually */}
      <div className="sr-only">
        <Link href="/docs">Documentation</Link>
        <Link href="/blog">Blog</Link>
      </div>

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

      {/* Back Link */}
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          All Articles
        </Link>
      </div>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500/10 rounded-full text-primary-600 text-sm font-medium mb-4">
          Category
        </div>
        <h1 className="text-4xl font-bold text-slate-800 mb-3">
          {category.name}
        </h1>
        <p className="text-lg text-slate-500 max-w-2xl">
          {category.description}
        </p>
      </section>

      {/* Other Categories */}
      <section className="max-w-7xl mx-auto px-4 mb-12">
        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/blog/category/${cat.slug}`}
              className={`px-4 py-2 rounded-full text-sm transition-all ${
                cat.slug === categorySlug
                  ? 'bg-primary-500 text-white'
                  : 'bg-white hover:bg-royal-100 border border-royal-200 hover:border-primary-400 text-slate-600 hover:text-primary-600'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Posts */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        {posts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-500">No articles in this category yet.</p>
            <Link href="/blog" className="text-primary-600 hover:text-primary-700 mt-4 inline-block">
              View all articles
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        )}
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
