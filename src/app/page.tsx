import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth'
import { Sparkles, MessageSquare, Key, Zap, Image, Code, Code2, Mic, Volume2, Presentation, Cpu, Globe, ArrowRight, Check, Bell } from 'lucide-react'
import MobileNav from '@/components/MobileNav'
import { OrganizationSchema, WebsiteSchema, SoftwareAppSchema } from '@/components/JsonLd'

export default async function HomePage() {
  const user = await getCurrentUser()

  return (
    <div className="min-h-screen bg-royal-50 overflow-hidden">
      {/* Structured Data for SEO */}
      <OrganizationSchema />
      <WebsiteSchema />
      <SoftwareAppSchema />

      {/* Animated Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-cyan w-[600px] h-[600px] -top-[200px] -left-[200px]" style={{ animationDelay: '0s' }} />
        <div className="orb orb-violet w-[500px] h-[500px] top-[30%] -right-[150px]" style={{ animationDelay: '2s' }} />
        <div className="orb orb-fuchsia w-[400px] h-[400px] bottom-[10%] left-[20%]" style={{ animationDelay: '4s' }} />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-royal-200 bg-royal-50/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl flex items-center justify-center shadow-glow-sm">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-800 tracking-tight">Fomoa AI</span>
              <span className="hidden sm:inline-flex px-2.5 py-1 bg-primary-500/10 text-primary-400 text-xs rounded-full font-semibold border border-primary-500/20">
                2.0
              </span>
            </div>

            {/* SEO Links - Hidden visually but crawlable */}
            <div className="sr-only">
              <Link href="/docs">Documentation</Link>
              <Link href="/blog">Blog</Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-2">
              <>
                <Link href="/blog" className="btn btn-ghost">
                  Blog
                </Link>
                <Link href="/docs" className="btn btn-ghost">
                  Docs
                </Link>
                <Link href="/chat" className="btn btn-primary">
                  <Bell className="w-4 h-4" />
                  Join Waitlist
                </Link>
              </>
            </div>

            {/* Mobile Navigation */}
            <MobileNav isLoggedIn={!!user} />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32 relative z-10">
          <div className="text-center max-w-5xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full mb-8 backdrop-blur-sm">
              <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
              <span className="text-sm text-amber-600 font-medium">Upgrading Infrastructure</span>
              <span className="text-slate-400">•</span>
              <span className="text-sm text-primary-400 font-medium">Join the Waitlist</span>
            </div>

            {/* Massive Headline */}
            <h1 className="text-5xl sm:text-7xl lg:text-8xl xl:text-9xl font-bold tracking-tight mb-8">
              <span className="text-slate-800">Fomoa AI</span>
              <br />
              <span className="gradient-text">2.0</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl lg:text-2xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed">
              Next-gen AI with vision, voice commands, and lightning-fast responses.
              Chat naturally, analyze images, and create presentations instantly.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link
                href="/chat"
                className="group btn btn-primary text-base px-8 py-4 rounded-2xl hover:shadow-glow-cyan transition-all duration-300"
              >
                <Bell className="w-5 h-5" />
                Join Waitlist
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/dashboard"
                className="btn btn-secondary text-base px-8 py-4 rounded-2xl"
              >
                <Key className="w-5 h-5" />
                API Access - Coming Soon
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
              <StatCard value="~3s" label="Response Time" />
              <StatCard value="T4 GPU" label="Acceleration" />
              <StatCard value="128K" label="Context Window" />
              <StatCard value="₹49" label="Per Million Tokens" />
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-subtle">
          <div className="w-6 h-10 rounded-full border-2 border-dark-600 flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-dark-500 rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* Features Banner */}
      <section className="relative py-6 border-y border-royal-200 bg-gradient-to-r from-primary-600/10 via-accent-violet/10 to-accent-fuchsia/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm">
            <FeaturePill icon={<Mic className="w-4 h-4" />} text="Voice Input" />
            <FeaturePill icon={<Volume2 className="w-4 h-4" />} text="Text-to-Speech" />
            <FeaturePill icon={<Presentation className="w-4 h-4" />} text="PPT Generation" />
            <FeaturePill icon={<Image className="w-4 h-4" />} text="Vision Analysis" />
            <FeaturePill icon={<Globe className="w-4 h-4" />} text="Hindi Support" />
          </div>
        </div>
      </section>

      {/* Features Section - Bento Grid */}
      <section className="py-24 sm:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-800 mb-4 tracking-tight">
              Powerful Features
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              Everything you need for modern AI workflows
            </p>
          </div>

          {/* Bento Grid */}
          <div className="bento-grid">
            {/* GPU Accelerated - Large Card */}
            <div className="bento-item bento-item-lg p-8 flex flex-col justify-between group">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/20 to-primary-500/5 flex items-center justify-center mb-6 group-hover:shadow-glow-cyan transition-all duration-500">
                <Cpu className="w-8 h-8 text-primary-400" />
              </div>
              <div>
                <span className="inline-flex px-2.5 py-1 bg-primary-500/10 text-primary-400 text-xs rounded-full font-medium mb-3">
                  NEW
                </span>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">GPU Accelerated</h3>
                <p className="text-slate-500">
                  Powered by NVIDIA T4 GPU for blazing fast inference. Get responses in ~3 seconds with enterprise-grade reliability.
                </p>
              </div>
            </div>

            {/* Voice Commands */}
            <BentoCard
              icon={<Mic className="w-6 h-6" />}
              title="Voice Commands"
              description="Speak to chat with built-in voice recognition."
              badge="NEW"
            />

            {/* Text-to-Speech */}
            <BentoCard
              icon={<Volume2 className="w-6 h-6" />}
              title="Text-to-Speech"
              description="Listen to AI responses read aloud."
              badge="NEW"
            />

            {/* PPT Generation */}
            <BentoCard
              icon={<Presentation className="w-6 h-6" />}
              title="PPT Generation"
              description="Create presentations instantly from text."
              badge="NEW"
            />

            {/* Vision */}
            <BentoCard
              icon={<Image className="w-6 h-6" />}
              title="Vision Analysis"
              description="Upload images for intelligent analysis."
            />

            {/* Hindi Support */}
            <BentoCard
              icon={<Globe className="w-6 h-6" />}
              title="Hindi Support"
              description="Full Hindi language understanding."
              badge="NEW"
            />

            {/* Natural Conversations */}
            <BentoCard
              icon={<MessageSquare className="w-6 h-6" />}
              title="Natural Chat"
              description="Context-aware conversations."
            />

            {/* API Access - Wide Card */}
            <div className="bento-item bento-item-wide p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 group">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-violet/20 to-accent-violet/5 flex items-center justify-center flex-shrink-0 group-hover:shadow-glow-violet transition-all duration-500">
                <Code className="w-7 h-7 text-accent-violet" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800 mb-2">OpenAI-Compatible API</h3>
                <p className="text-slate-500">
                  Integrate AI into your applications with our fully compatible API. Drop-in replacement for OpenAI with streaming support.
                </p>
              </div>
              <Link href="/docs" className="btn btn-secondary whitespace-nowrap">
                View Docs
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Streaming */}
            <BentoCard
              icon={<Zap className="w-6 h-6" />}
              title="Streaming"
              description="Real-time response streaming."
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 sm:py-32 relative bg-royal-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-800 mb-4 tracking-tight">
              Get Started in Seconds
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              Three simple steps to powerful AI
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <StepCard
              number="1"
              title="Sign Up Free"
              description="Create your account and get $10 in free credits instantly. No credit card required."
            />
            <StepCard
              number="2"
              title="Start Chatting"
              description="Use voice or text to chat. Upload images, generate PPTs, and more."
            />
            <StepCard
              number="3"
              title="Integrate API"
              description="Use our OpenAI-compatible API to add AI to your applications."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 sm:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-800 mb-4 tracking-tight">
              Simple, Transparent Pricing
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              Start free, scale as you grow
            </p>
          </div>

          <div className="max-w-lg mx-auto">
            <div className="luminous-border rounded-3xl">
              <div className="card-glass rounded-3xl p-8 sm:p-10">
                <div className="text-center">
                  <span className="inline-flex px-3 py-1 bg-primary-500/10 text-primary-400 text-xs rounded-full font-semibold mb-4 border border-primary-500/20">
                    MOST POPULAR
                  </span>
                  <h3 className="text-2xl font-bold text-slate-800 mb-2">Pay As You Go</h3>
                  <div className="flex items-baseline justify-center gap-2 mb-4">
                    <span className="text-5xl font-bold text-slate-800">₹49</span>
                    <span className="text-slate-500">/ million tokens</span>
                  </div>
                  <p className="text-slate-500 mb-8">
                    Get <span className="text-primary-400 font-semibold">₹500 free credits</span> on signup (~10M tokens)
                  </p>

                  <ul className="text-left space-y-4 mb-10">
                    <PricingFeature text="Fomoa AI 2.0 (T4 GPU)" />
                    <PricingFeature text="Voice input & Text-to-Speech" />
                    <PricingFeature text="PPT generation" />
                    <PricingFeature text="Image analysis & Vision" />
                    <PricingFeature text="Hindi language support" />
                    <PricingFeature text="128K context window" />
                    <PricingFeature text="OpenAI-compatible API" />
                    <PricingFeature text="Streaming responses" />
                  </ul>

                  <Link
                    href="/chat"
                    className="btn btn-primary w-full py-4 text-base rounded-xl hover:shadow-glow-cyan transition-all"
                  >
                    <Bell className="w-4 h-4" />
                    Join Waitlist
                  </Link>
                  <Link
                    href="/docs"
                    className="text-slate-500 hover:text-primary-400 text-sm mt-6 inline-flex items-center gap-1 transition-colors"
                  >
                    View API documentation
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-royal-200 py-12 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-800">Fomoa AI</span>
              <span className="text-xs text-primary-400 font-medium">2.0</span>
            </div>
            <div className="flex items-center gap-8">
              <Link href="/docs" className="text-slate-500 hover:text-slate-800 transition-colors text-sm">
                Documentation
              </Link>
              <Link href="/blog" className="text-slate-500 hover:text-slate-800 transition-colors text-sm">
                Blog
              </Link>
              <Link href="/docs#pricing" className="text-slate-500 hover:text-slate-800 transition-colors text-sm">
                Pricing
              </Link>
              <Link href="/chat" className="text-slate-500 hover:text-slate-800 transition-colors text-sm">
                Chat
              </Link>
            </div>
            <p className="text-slate-400 text-sm">
              &copy; {new Date().getFullYear()} Fomoa AI. Powered by T4 GPU.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="card-glass p-4 sm:p-6 text-center group hover:border-primary-500/30 transition-all duration-300">
      <div className="text-2xl sm:text-3xl font-bold text-slate-800 mb-1">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  )
}

function FeaturePill({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-slate-800/80">
      <span className="text-primary-400">{icon}</span>
      <span>{text}</span>
    </div>
  )
}

function StepCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="text-center group">
      <div className="w-16 h-16 bg-gradient-to-br from-primary-500/20 to-accent-violet/10 rounded-2xl flex items-center justify-center text-primary-400 text-2xl font-bold mx-auto mb-6 border border-primary-500/20 group-hover:shadow-glow-cyan/30 transition-all duration-500">
        {number}
      </div>
      <h3 className="text-xl font-semibold text-slate-800 mb-3">{title}</h3>
      <p className="text-slate-500 leading-relaxed">{description}</p>
    </div>
  )
}

function BentoCard({ icon, title, description, badge }: { icon: React.ReactNode; title: string; description: string; badge?: string }) {
  return (
    <div className="bento-item p-6 flex flex-col group">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-primary-500/5 flex items-center justify-center text-primary-400 mb-4 group-hover:shadow-glow-sm transition-all duration-500">
        {icon}
      </div>
      <div className="flex-1">
        {badge && (
          <span className="inline-flex px-2 py-0.5 bg-primary-500/10 text-primary-400 text-xs rounded-full font-medium mb-2">
            {badge}
          </span>
        )}
        <h3 className="text-lg font-semibold text-slate-800 mb-1">{title}</h3>
        <p className="text-slate-500 text-sm">{description}</p>
      </div>
    </div>
  )
}

function PricingFeature({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-3 text-slate-600">
      <div className="w-5 h-5 rounded-full bg-primary-500/10 flex items-center justify-center flex-shrink-0">
        <Check className="w-3 h-3 text-primary-400" />
      </div>
      {text}
    </li>
  )
}
