import Link from 'next/link'
import { Sparkles, Calendar, Clock, ArrowRight, BookOpen, Tag } from 'lucide-react'
import { getAllPosts, getFeaturedPosts, categories, type BlogPost } from '@/lib/blog'

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function PostCard({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group block bg-white/80 backdrop-blur-sm rounded-2xl border border-royal-200 overflow-hidden hover:border-primary-400 hover:shadow-lg transition-all duration-300 ${featured ? 'md:col-span-2 lg:col-span-1' : ''}`}
    >
      <div className="p-6">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-xs px-2.5 py-1 bg-primary-500/10 text-primary-600 rounded-full font-medium">
            {post.category.charAt(0).toUpperCase() + post.category.slice(1)}
          </span>
          {post.featured && (
            <span className="text-xs px-2.5 py-1 bg-amber-500/10 text-amber-600 rounded-full font-medium">
              Featured
            </span>
          )}
        </div>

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

export default function BlogPage() {
  const posts = getAllPosts()
  const featuredPosts = getFeaturedPosts()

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

      {/* Hero */}
      <section className="relative py-16 px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-500/5 to-transparent" />
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500/10 rounded-full text-primary-600 text-sm font-medium mb-6">
            <BookOpen className="w-4 h-4" />
            Fomoa AI Blog
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            AI Insights & Tutorials
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Learn to build intelligent applications with guides, tutorials, and best practices from the Fomoa AI team.
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="flex flex-wrap gap-3 justify-center">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/blog/category/${category.slug}`}
              className="px-4 py-2 bg-white hover:bg-royal-100 border border-royal-200 hover:border-primary-400 rounded-full text-sm text-slate-600 hover:text-primary-600 transition-all"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Posts */}
      {featuredPosts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-500" />
            Featured Articles
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPosts.map((post) => (
              <PostCard key={post.slug} post={post} featured />
            ))}
          </div>
        </section>
      )}

      {/* All Posts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">All Articles</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary-500/10 to-accent-violet/10 border-y border-royal-200 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-4">
            Ready to Build with AI?
          </h2>
          <p className="text-slate-500 mb-8">
            Start integrating powerful AI capabilities into your applications today.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/register"
              className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium transition-all"
            >
              Get Started Free
            </Link>
            <Link
              href="/docs"
              className="px-6 py-3 bg-white hover:bg-royal-100 text-slate-700 border border-royal-200 rounded-xl font-medium transition-all"
            >
              View Documentation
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
