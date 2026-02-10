'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Sparkles, Mail, Lock, User, Loader2, ArrowRight, Gift, Cpu, Mic, Check } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register')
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
          <div className="orb orb-violet w-[500px] h-[500px] top-1/4 -left-[100px]" style={{ animationDelay: '0s' }} />
          <div className="orb orb-cyan w-[400px] h-[400px] bottom-1/4 right-[50px]" style={{ animationDelay: '2s' }} />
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
            Start for free
          </h2>
          <p className="text-slate-500 text-lg mb-8">
            Get ₹500 in free credits to explore all features.
          </p>

          {/* Free Credits Card */}
          <div className="card-glass rounded-2xl p-6 mb-8 border border-primary-500/20">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-lime/20 to-accent-lime/5 flex items-center justify-center">
                <Gift className="w-6 h-6 text-accent-lime" />
              </div>
              <div>
                <h3 className="text-slate-800 font-bold text-lg">₹500 Free Credits</h3>
                <p className="text-slate-500 text-sm">~10 million tokens</p>
              </div>
            </div>
            <div className="space-y-2">
              <BenefitItem text="No credit card required" />
              <BenefitItem text="Full access to all features" />
              <BenefitItem text="Voice, Vision, PPT generation" />
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <FeatureItem
              icon={<Cpu className="w-5 h-5" />}
              title="GPU Powered"
              description="NVIDIA T4 acceleration"
            />
            <FeatureItem
              icon={<Mic className="w-5 h-5" />}
              title="Voice & Vision"
              description="Talk and show images"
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
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Create account</h1>
            <p className="text-slate-500">
              Get started with <span className="text-primary-400 font-medium">₹500 free credits</span>
            </p>
          </div>

          <div className="luminous-border rounded-2xl">
            <div className="card-glass rounded-2xl p-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-600 mb-2">
                    Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-glass pl-12 py-4"
                      placeholder="Your name"
                    />
                  </div>
                </div>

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
                      placeholder="At least 8 characters"
                      minLength={8}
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
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-slate-500">
                  Already have an account?{' '}
                  <Link href="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                    Sign in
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

function BenefitItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 text-slate-600 text-sm">
      <Check className="w-4 h-4 text-accent-lime" />
      {text}
    </div>
  )
}
