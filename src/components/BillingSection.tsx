'use client'

import { useState, useEffect } from 'react'
import {
  Plus,
  Check,
  Loader2,
  Download,
  CreditCard,
  Sparkles,
  Zap,
  Crown,
  Building2,
  Receipt,
  ChevronRight,
  AlertCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Credit packages - ₹49 per million tokens
const CREDIT_PACKAGES = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 10,
    price: 99,
    priceDisplay: '₹99',
    description: '~200K tokens',
    popular: false,
    icon: Zap,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'pro',
    name: 'Pro Pack',
    credits: 50,
    price: 399,
    priceDisplay: '₹399',
    description: '~1M tokens',
    popular: true,
    savings: '20% off',
    icon: Sparkles,
    color: 'from-primary-500 to-accent-violet',
  },
  {
    id: 'business',
    name: 'Business Pack',
    credits: 150,
    price: 999,
    priceDisplay: '₹999',
    description: '~3M tokens',
    popular: false,
    savings: '33% off',
    icon: Crown,
    color: 'from-accent-violet to-accent-fuchsia',
  },
  {
    id: 'enterprise',
    name: 'Enterprise Pack',
    credits: 500,
    price: 2999,
    priceDisplay: '₹2,999',
    description: '~10M tokens',
    popular: false,
    savings: '40% off',
    icon: Building2,
    color: 'from-amber-500 to-orange-500',
  },
]

interface Payment {
  id: string
  amount: number
  credits: number
  currency: string
  status: string
  method: string | null
  description: string | null
  createdAt: string
  completedAt: string | null
  invoice: {
    id: string
    number: string
    amount: number
    pdfUrl: string | null
  } | null
}

interface User {
  id: string
  email: string
  name: string | null
  credits: number
  role: string
}

interface Props {
  user: User
  onCreditsUpdate?: (newCredits: number) => void
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, callback: () => void) => void
    }
  }
}

export default function BillingSection({ user, onCreditsUpdate }: Props) {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [payments, setPayments] = useState<Payment[]>([])
  const [loadingPayments, setLoadingPayments] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    fetchPayments()
    loadRazorpayScript()
  }, [])

  const loadRazorpayScript = () => {
    if (document.getElementById('razorpay-script')) return

    const script = document.createElement('script')
    script.id = 'razorpay-script'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)
  }

  const fetchPayments = async () => {
    try {
      const res = await fetch('/api/payments/history?limit=10')
      const data = await res.json()
      setPayments(data.payments || [])
    } catch (error) {
      console.error('Failed to fetch payments:', error)
    } finally {
      setLoadingPayments(false)
    }
  }

  const handlePurchase = async (packageId: string) => {
    setSelectedPackage(packageId)
    setProcessing(true)
    setError(null)

    try {
      // Create order
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create order')
      }

      // Open Razorpay checkout
      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'Fomoa AI',
        description: data.payment.packageName,
        order_id: data.order.id,
        prefill: {
          name: data.prefill.name,
          email: data.prefill.email,
        },
        theme: {
          color: '#22d3ee',
          backdrop_color: 'rgba(0, 0, 0, 0.8)',
        },
        modal: {
          ondismiss: () => {
            setProcessing(false)
            setSelectedPackage(null)
          },
        },
        handler: async (response: {
          razorpay_order_id: string
          razorpay_payment_id: string
          razorpay_signature: string
        }) => {
          // Verify payment
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response),
            })

            const verifyData = await verifyRes.json()

            if (!verifyRes.ok) {
              throw new Error(verifyData.error || 'Payment verification failed')
            }

            setSuccess(`Successfully added ${verifyData.payment.credits} credits!`)
            fetchPayments()
            onCreditsUpdate?.(verifyData.newBalance)
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Payment verification failed')
          } finally {
            setProcessing(false)
            setSelectedPackage(null)
          }
        },
      }

      const razorpay = new window.Razorpay(options)
      razorpay.on('payment.failed', () => {
        setError('Payment failed. Please try again.')
        setProcessing(false)
        setSelectedPackage(null)
      })
      razorpay.open()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initiate payment')
      setProcessing(false)
      setSelectedPackage(null)
    }
  }

  const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Billing & Credits</h2>
        <p className="text-slate-500 text-sm mt-1">
          Purchase credits and manage your billing
        </p>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
          <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-300">
            &times;
          </button>
        </div>
      )}

      {success && (
        <div className="p-4 bg-accent-lime/10 border border-accent-lime/30 rounded-xl flex items-center gap-3 text-accent-lime">
          <Check className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{success}</p>
          <button onClick={() => setSuccess(null)} className="ml-auto text-accent-lime hover:text-accent-lime/80">
            &times;
          </button>
        </div>
      )}

      {/* Current Balance */}
      <div className="card-glass rounded-2xl p-5 sm:p-6 border border-accent-lime/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-lime/5 to-transparent pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base sm:text-lg font-medium text-slate-600">Current Balance</h3>
            <p className="text-3xl sm:text-4xl font-bold text-gray-900 mt-2">₹{user.credits.toFixed(0)}</p>
            <p className="text-sm text-slate-500 mt-1">~{Math.round(user.credits / 49 * 1000).toLocaleString()}K tokens available</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 bg-accent-lime/10 rounded-xl border border-accent-lime/20">
            <div className="w-2.5 h-2.5 bg-accent-lime rounded-full animate-pulse" />
            <span className="text-sm text-accent-lime font-medium">Active</span>
          </div>
        </div>
      </div>

      {/* Credit Packages */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Buy Credits</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CREDIT_PACKAGES.map((pkg) => {
            const Icon = pkg.icon
            const isSelected = selectedPackage === pkg.id
            const isProcessing = processing && isSelected

            return (
              <div
                key={pkg.id}
                className={cn(
                  'card-glass rounded-2xl p-5 relative overflow-hidden transition-all duration-300 cursor-pointer group',
                  pkg.popular ? 'border-2 border-primary-500/50' : 'border border-royal-200',
                  isSelected && 'ring-2 ring-primary-500'
                )}
                onClick={() => !processing && handlePurchase(pkg.id)}
              >
                {/* Popular badge */}
                {pkg.popular && (
                  <div className="absolute top-0 right-0 px-3 py-1 bg-primary-500 text-white text-xs font-bold rounded-bl-xl">
                    POPULAR
                  </div>
                )}

                {/* Savings badge */}
                {pkg.savings && (
                  <div className="absolute top-0 left-0 px-2 py-1 bg-accent-lime/20 text-accent-lime text-xs font-medium rounded-br-xl">
                    {pkg.savings}
                  </div>
                )}

                {/* Gradient glow on hover */}
                <div className={cn(
                  'absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity',
                  pkg.color
                )} />

                <div className="relative">
                  {/* Icon */}
                  <div className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br',
                    pkg.color
                  )}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>

                  {/* Package info */}
                  <h4 className="text-gray-900 font-semibold text-lg">{pkg.name}</h4>
                  <p className="text-slate-500 text-sm mb-4">{pkg.description}</p>

                  {/* Credits */}
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-3xl font-bold text-gray-900">₹{pkg.credits}</span>
                    <span className="text-slate-500 text-sm">credits</span>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-primary-400">{pkg.priceDisplay}</span>
                    <button
                      disabled={processing}
                      className={cn(
                        'px-4 py-2 min-h-[40px] rounded-xl font-medium text-sm transition-all',
                        isProcessing
                          ? 'bg-royal-200 text-slate-500'
                          : 'bg-white/10 text-white hover:bg-white/20 group-hover:bg-primary-500 group-hover:text-white'
                      )}
                    >
                      {isProcessing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        'Buy'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Payment History */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment History</h3>
        <div className="card-glass rounded-2xl overflow-hidden">
          {loadingPayments ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-primary-400 animate-spin" />
            </div>
          ) : payments.length === 0 ? (
            <div className="text-center py-12 px-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-royal-100 flex items-center justify-center">
                <Receipt className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-500 font-medium">No payments yet</p>
              <p className="text-slate-400 text-sm mt-1">
                Your payment history will appear here
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr className="text-left text-slate-500 text-xs sm:text-sm border-b border-royal-200">
                    <th className="p-4 font-medium">Date</th>
                    <th className="p-4 font-medium">Description</th>
                    <th className="p-4 font-medium text-right">Amount</th>
                    <th className="p-4 font-medium text-center">Status</th>
                    <th className="p-4 font-medium text-right">Invoice</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-royal-200 hover:bg-royal-100 transition-colors">
                      <td className="p-4 text-slate-600">
                        {formatDate(payment.createdAt)}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-slate-400" />
                          <span className="text-slate-700">{payment.description || `${payment.credits} Credits`}</span>
                        </div>
                        {payment.method && (
                          <span className="text-xs text-slate-400 mt-0.5 block">
                            via {payment.method.toUpperCase()}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right text-slate-700 font-medium">
                        {formatINR(payment.amount)}
                      </td>
                      <td className="p-4 text-center">
                        <span className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-medium',
                          payment.status === 'completed' && 'bg-accent-lime/10 text-accent-lime',
                          payment.status === 'pending' && 'bg-amber-500/10 text-amber-400',
                          payment.status === 'failed' && 'bg-red-500/10 text-red-400'
                        )}>
                          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {payment.invoice && payment.status === 'completed' && (
                          <a
                            href={`/api/invoices/${payment.invoice.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-royal-100 hover:bg-royal-200 rounded-lg text-xs text-primary-400 hover:text-primary-300 transition-all"
                          >
                            <Download className="w-3.5 h-3.5" />
                            {payment.invoice.number}
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Pricing Info */}
      <div className="card-glass rounded-2xl p-5 sm:p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Pricing Details</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="p-4 bg-royal-100 rounded-xl">
            <p className="text-slate-500 text-sm">API Usage</p>
            <p className="text-xl font-bold text-gray-900 mt-1">₹49</p>
            <p className="text-xs text-slate-400 mt-1">per million tokens</p>
          </div>
          <div className="p-4 bg-royal-100 rounded-xl">
            <p className="text-slate-500 text-sm">Chat Interface</p>
            <p className="text-xl font-bold text-gray-900 mt-1">₹49</p>
            <p className="text-xs text-slate-400 mt-1">per million tokens</p>
          </div>
          <div className="p-4 bg-accent-lime/10 rounded-xl border border-accent-lime/20">
            <p className="text-slate-500 text-sm">Image Processing</p>
            <p className="text-xl font-bold text-accent-lime mt-1">Free</p>
            <p className="text-xs text-slate-400 mt-1">included with API</p>
          </div>
        </div>
      </div>
    </div>
  )
}
