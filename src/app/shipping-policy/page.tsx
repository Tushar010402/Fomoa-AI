import Link from 'next/link'
import { Sparkles, Package, Cloud, Zap } from 'lucide-react'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shipping Policy',
  description: 'Fomoa AI shipping and delivery policy for digital services and AI credits.',
  openGraph: {
    title: 'Shipping Policy | Fomoa AI',
    description: 'Fomoa AI shipping and delivery policy for digital services.',
    url: 'https://fomoa.cloud/shipping-policy',
  },
  alternates: {
    canonical: 'https://fomoa.cloud/shipping-policy',
  },
}

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-royal-50">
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
            <Package className="w-4 h-4" />
            Shipping Policy
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Delivery Policy
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Last updated: January 2026
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-royal-200 p-8 md:p-12">

          {/* Digital Services Notice */}
          <div className="mb-8 p-6 bg-primary-500/5 rounded-xl border border-primary-200">
            <div className="flex items-center gap-3 mb-3">
              <Cloud className="w-6 h-6 text-primary-600" />
              <h2 className="text-xl font-semibold text-slate-800">100% Digital Services</h2>
            </div>
            <p className="text-slate-600">
              Fomoa AI provides entirely digital services and products. There are no physical goods to ship.
              All services are delivered electronically and instantly upon successful payment.
            </p>
          </div>

          <div className="prose prose-slate max-w-none">
            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Zap className="w-6 h-6 text-primary-600" />
              Instant Delivery
            </h2>
            <p className="text-slate-600 mb-6">
              All Fomoa AI credits and services are delivered instantly and electronically:
            </p>

            <div className="space-y-6">
              <div className="p-4 bg-royal-50 rounded-xl">
                <h3 className="font-semibold text-slate-800 mb-2">1. AI Credits</h3>
                <p className="text-slate-600">
                  Upon successful payment, AI credits are automatically added to your Fomoa AI account.
                  This process is instant and you can start using your credits immediately after payment confirmation.
                </p>
              </div>

              <div className="p-4 bg-royal-50 rounded-xl">
                <h3 className="font-semibold text-slate-800 mb-2">2. Account Activation</h3>
                <p className="text-slate-600">
                  New accounts are activated instantly upon registration. No shipping or delivery time is required.
                </p>
              </div>

              <div className="p-4 bg-royal-50 rounded-xl">
                <h3 className="font-semibold text-slate-800 mb-2">3. Service Access</h3>
                <p className="text-slate-600">
                  Access to all Fomoa AI services (Chat, Vision AI, API, etc.) is granted immediately.
                  You can access these services from any device with an internet connection.
                </p>
              </div>

              <div className="p-4 bg-royal-50 rounded-xl">
                <h3 className="font-semibold text-slate-800 mb-2">4. Digital Invoices</h3>
                <p className="text-slate-600">
                  Invoices and receipts are generated digitally and sent to your registered email address
                  within minutes of successful payment. You can also download invoices from your account dashboard.
                </p>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 mt-10 mb-4">Delivery Confirmation</h2>
            <p className="text-slate-600 mb-4">
              Upon successful delivery of your purchased credits or services, you will receive:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>Email confirmation with transaction details</li>
              <li>Updated credit balance in your account dashboard</li>
              <li>Digital invoice/receipt for your records</li>
              <li>In-app notification confirming the purchase</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mt-10 mb-4">Delivery Issues</h2>
            <p className="text-slate-600 mb-4">
              If you experience any issues with the delivery of your purchased services or credits:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>Check your account dashboard for updated credit balance</li>
              <li>Check your email (including spam folder) for confirmation</li>
              <li>Wait for 15 minutes as some payments may take time to process</li>
              <li>Contact our support team at <a href="mailto:support@fomoa.cloud" className="text-primary-600 hover:text-primary-700">support@fomoa.cloud</a> with your transaction ID</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mt-10 mb-4">No Physical Shipping</h2>
            <p className="text-slate-600">
              Since Fomoa AI is a purely digital service platform, we do not:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>Ship any physical products</li>
              <li>Require any shipping address</li>
              <li>Charge any shipping fees</li>
              <li>Have any delivery timeframes beyond instant electronic delivery</li>
            </ul>

            <div className="mt-10 p-6 bg-slate-100 rounded-xl">
              <h3 className="font-semibold text-slate-800 mb-2">Contact Us</h3>
              <p className="text-slate-600">
                If you have any questions about our delivery policy, please contact us at{' '}
                <a href="mailto:support@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                  support@fomoa.cloud
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-royal-200 py-8 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <div className="flex flex-wrap justify-center gap-4 mb-4">
            <Link href="/contact" className="hover:text-primary-600">Contact Us</Link>
            <Link href="/privacy" className="hover:text-primary-600">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-primary-600">Terms & Conditions</Link>
            <Link href="/refund-policy" className="hover:text-primary-600">Refund Policy</Link>
          </div>
          <p>&copy; {new Date().getFullYear()} Fomoa AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
