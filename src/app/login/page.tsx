'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, Mail, Lock, Loader2, ArrowRight, Zap, Shield, Globe } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to login')
      }

      router.push('/chat')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-royal-50">
      {/* Left Side - Visual */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden">
        {/* Animated Orbs */}
        <div className="absolute inset-0">
          <div className="orb orb-cyan w-[500px] h-[500px] top-1/4 -left-[100px]" style={{ animationDelay: '0s' }} />
          <div className="orb orb-violet w-[400px] h-[400px] bottom-1/4 right-[50px]" style={{ animationDelay: '2s' }} />
          <div className="orb orb-fuchsia w-[300px] h-[300px] top-[60%] left-[30%]" style={{ animationDelay: '4s' }} />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-md px-8">
          <Link href="/" className="inline-flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl flex items-center justify-center shadow-glow-sm">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-800">Fomoa AI</span>
          </Link>

          <h2 className="text-4xl font-bold text-slate-800 mb-4 tracking-tight">
            Welcome back
          </h2>
          <p className="text-slate-500 text-lg mb-12">
            Sign in to continue your AI journey with lightning-fast responses.
          </p>

          {/* Features */}
          <div className="space-y-6">
            <FeatureItem
              icon={<Zap className="w-5 h-5" />}
              title="Lightning Fast"
              description="~3 second response times"
            />
            <FeatureItem
              icon={<Shield className="w-5 h-5" />}
              title="Secure & Private"
              description="Enterprise-grade security"
            />
            <FeatureItem
              icon={<Globe className="w-5 h-5" />}
              title="Multilingual"
              description="English & Hindi support"
            />
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 lg:px-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl flex items-center justify-center shadow-glow-sm">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-slate-800">Fomoa AI</span>
            </Link>
          </div>

          <div className="text-center lg:text-left mb-8">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Sign in</h1>
            <p className="text-slate-500">
              Enter your credentials to access your account
            </p>
          </div>

          <div className="luminous-border rounded-2xl">
            <div className="card-glass rounded-2xl p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-600 mb-2">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-glass pl-12 py-4"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-600 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-glass pl-12 py-4"
                      placeholder="Enter your password"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary w-full py-4 text-base rounded-xl hover:shadow-glow-cyan transition-all group"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-slate-500">
                  Don&apos;t have an account?{' '}
                  <Link href="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                    Sign up free
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 rounded-xl bg-royal-100 border border-royal-200 flex items-center justify-center text-primary-400 flex-shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="text-slate-800 font-medium mb-1">{title}</h3>
        <p className="text-slate-500 text-sm">{description}</p>
      </div>
    </div>
  )
}
