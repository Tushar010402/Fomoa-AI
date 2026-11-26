import Link from 'next/link'
import { Sparkles, Key, ArrowLeft, Bell, Code, Zap } from 'lucide-react'

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-royal-50 flex items-center justify-center relative overflow-hidden">
      {/* Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-violet w-[500px] h-[500px] -top-[150px] right-[-200px]" style={{ animationDelay: '0s' }} />
        <div className="orb orb-fuchsia w-[400px] h-[400px] bottom-[-100px] left-[-100px]" style={{ animationDelay: '3s' }} />
      </div>

      <div className="max-w-2xl mx-auto px-4 text-center relative z-10">
        {/* Icon */}
        <div className="w-20 h-20 bg-gradient-to-br from-accent-violet to-accent-fuchsia rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-glow-sm">
          <Key className="w-10 h-10 text-white" />
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full mb-6">
          <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
          <span className="text-sm text-amber-600 font-medium">Coming Soon</span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-800 mb-6 tracking-tight">
          API Access <span className="gradient-text">Coming Soon</span>
        </h1>

        {/* Description */}
        <p className="text-lg sm:text-xl text-slate-500 mb-10 max-w-xl mx-auto leading-relaxed">
          We&apos;re building something powerful. API keys, usage dashboard, and billing
          will be available soon. Join the waitlist for early access.
        </p>

        {/* Feature Preview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="card-glass rounded-xl p-5 text-center">
            <Key className="w-6 h-6 text-primary-400 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-slate-800">API Keys</h3>
            <p className="text-xs text-slate-500 mt-1">Manage your keys</p>
          </div>
          <div className="card-glass rounded-xl p-5 text-center">
            <Code className="w-6 h-6 text-accent-violet mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-slate-800">OpenAI Compatible</h3>
            <p className="text-xs text-slate-500 mt-1">Drop-in replacement</p>
          </div>
          <div className="card-glass rounded-xl p-5 text-center">
            <Zap className="w-6 h-6 text-accent-fuchsia mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-slate-800">Usage Analytics</h3>
            <p className="text-xs text-slate-500 mt-1">Track your usage</p>
          </div>
        </div>

        {/* Waitlist Form */}
        <div className="card-glass rounded-2xl p-8 mb-8 max-w-md mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Bell className="w-5 h-5 text-primary-400" />
            <h3 className="text-lg font-semibold text-slate-800">Join the Waitlist</h3>
          </div>
          <p className="text-sm text-slate-500 mb-6">Be first in line when API access launches. Priority access for waitlist members.</p>
          <form action="https://formspree.io/f/xpwzgkqr" method="POST" className="space-y-4">
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              required
              className="w-full px-4 py-3 rounded-xl bg-royal-50 border border-royal-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all"
            />
            <input type="hidden" name="_subject" value="Fomoa AI API Waitlist" />
            <button
              type="submit"
              className="btn btn-primary w-full py-3 text-base rounded-xl hover:shadow-glow-cyan transition-all"
            >
              <Bell className="w-4 h-4" />
              Join Waitlist
            </button>
          </form>
        </div>

        {/* Back Link */}
        <Link href="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-400 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  )
}
