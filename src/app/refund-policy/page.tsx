import Link from 'next/link'
import { Sparkles, RefreshCw, CreditCard, HelpCircle, CheckCircle, XCircle } from 'lucide-react'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Cancellation and Refund Policy',
  description: 'Fomoa AI cancellation and refund policy. Learn about our refund process for AI credits and services.',
  openGraph: {
    title: 'Cancellation and Refund Policy | Fomoa AI',
    description: 'Fomoa AI cancellation and refund policy for AI credits and services.',
    url: 'https://fomoa.cloud/refund-policy',
  },
  alternates: {
    canonical: 'https://fomoa.cloud/refund-policy',
  },
}

export default function RefundPolicyPage() {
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
            <RefreshCw className="w-4 h-4" />
            Refund Policy
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Cancellation & Refund Policy
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Last updated: January 2026
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-royal-200 p-8 md:p-12">
          <div className="prose prose-slate max-w-none">

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Overview</h2>
            <p className="text-slate-600 mb-6">
              At Fomoa AI, we strive to ensure customer satisfaction with our AI services. This policy outlines
              the terms and conditions for cancellations and refunds for credits purchased on our platform.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-primary-600" />
              Credit Purchases
            </h2>
            <p className="text-slate-600 mb-4">
              All credit purchases on Fomoa AI are final. Due to the digital nature of our services:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>Credits are delivered instantly upon successful payment</li>
              <li>Credits are non-refundable once added to your account</li>
              <li>Credits do not expire and remain in your account until used</li>
              <li>Unused credits cannot be converted back to cash</li>
            </ul>

            {/* Refund Eligibility */}
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Refund Eligibility</h2>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {/* Eligible */}
              <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-semibold text-green-800">Eligible for Refund</span>
                </div>
                <ul className="text-green-700 text-sm space-y-2">
                  <li>• Duplicate/accidental payments</li>
                  <li>• Payment charged but credits not received</li>
                  <li>• Technical error causing overcharge</li>
                  <li>• Service unavailable for extended period</li>
                  <li>• Unauthorized transactions (with proof)</li>
                </ul>
              </div>

              {/* Not Eligible */}
              <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <span className="font-semibold text-red-800">Not Eligible for Refund</span>
                </div>
                <ul className="text-red-700 text-sm space-y-2">
                  <li>• Credits already used/consumed</li>
                  <li>• Change of mind after purchase</li>
                  <li>• Dissatisfaction with AI responses</li>
                  <li>• Account suspended for Terms violation</li>
                  <li>• Requests made after 7 days of purchase</li>
                </ul>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Refund Process</h2>
            <p className="text-slate-600 mb-4">
              To request a refund, please follow these steps:
            </p>
            <ol className="list-decimal list-inside text-slate-600 space-y-3 mb-6">
              <li>
                <strong>Contact Support:</strong> Email us at{' '}
                <a href="mailto:support@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                  support@fomoa.cloud
                </a>
                {' '}with subject line &quot;Refund Request&quot;
              </li>
              <li>
                <strong>Provide Details:</strong> Include your registered email, transaction ID, amount,
                date of purchase, and reason for refund
              </li>
              <li>
                <strong>Review Period:</strong> Our team will review your request within 3-5 business days
              </li>
              <li>
                <strong>Decision:</strong> You will receive an email with the decision and next steps
              </li>
              <li>
                <strong>Processing:</strong> Approved refunds are processed within 5-7 business days
              </li>
            </ol>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Refund Timeline</h2>
            <div className="p-4 bg-royal-50 rounded-xl mb-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-royal-200">
                    <th className="text-left py-2 text-slate-800">Payment Method</th>
                    <th className="text-left py-2 text-slate-800">Refund Timeline</th>
                  </tr>
                </thead>
                <tbody className="text-slate-600">
                  <tr className="border-b border-royal-100">
                    <td className="py-2">UPI</td>
                    <td className="py-2">2-4 business days</td>
                  </tr>
                  <tr className="border-b border-royal-100">
                    <td className="py-2">Credit/Debit Card</td>
                    <td className="py-2">5-7 business days</td>
                  </tr>
                  <tr className="border-b border-royal-100">
                    <td className="py-2">Net Banking</td>
                    <td className="py-2">5-7 business days</td>
                  </tr>
                  <tr>
                    <td className="py-2">Wallet</td>
                    <td className="py-2">2-3 business days</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-slate-500 text-sm mb-6">
              Note: Actual refund time may vary depending on your bank or payment provider.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Cancellation Policy</h2>
            <p className="text-slate-600 mb-4">
              <strong>Account Cancellation:</strong> You may cancel your Fomoa AI account at any time by contacting
              our support team. Upon cancellation:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>Your account will be deactivated immediately</li>
              <li>Any unused credits will be forfeited</li>
              <li>Your data will be deleted as per our Privacy Policy</li>
              <li>No refund will be provided for unused credits</li>
            </ul>

            <p className="text-slate-600 mb-6">
              <strong>Order Cancellation:</strong> Since credits are delivered instantly, orders cannot be
              cancelled after payment is completed. If you wish to cancel a payment in progress, please
              close the payment window before completing the transaction.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Partial Refunds</h2>
            <p className="text-slate-600 mb-6">
              In certain cases, partial refunds may be granted at our discretion. For example, if you purchased
              credits but only a portion was affected by a technical issue, we may refund only the affected amount.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Credit Compensation</h2>
            <p className="text-slate-600 mb-6">
              As an alternative to monetary refunds, we may offer credit compensation in the following cases:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>Service outages or technical issues</li>
              <li>Failed AI requests due to system errors</li>
              <li>Quality issues with AI-generated content</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-primary-600" />
              Frequently Asked Questions
            </h2>

            <div className="space-y-4 mb-6">
              <div className="p-4 bg-slate-50 rounded-xl">
                <h4 className="font-semibold text-slate-800 mb-2">Can I get a refund if I don&apos;t like the AI responses?</h4>
                <p className="text-slate-600 text-sm">
                  No. Due to the subjective nature of AI content quality, we cannot offer refunds based on
                  dissatisfaction with AI outputs. However, we continuously work to improve our AI models.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl">
                <h4 className="font-semibold text-slate-800 mb-2">What if my credits were used without my knowledge?</h4>
                <p className="text-slate-600 text-sm">
                  If you believe your account was compromised, contact us immediately. We will investigate and
                  may restore credits if unauthorized usage is confirmed.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl">
                <h4 className="font-semibold text-slate-800 mb-2">Do credits expire?</h4>
                <p className="text-slate-600 text-sm">
                  No, purchased credits do not expire. They remain in your account until used.
                  However, if an account remains inactive for 12 months, it may be subject to deletion.
                </p>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Contact Us</h2>
            <p className="text-slate-600">
              For any questions about our refund policy or to request a refund:
            </p>
            <div className="mt-4 p-4 bg-primary-500/5 rounded-xl border border-primary-200">
              <p className="text-slate-700">
                <strong>Email:</strong>{' '}
                <a href="mailto:support@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                  support@fomoa.cloud
                </a>
              </p>
              <p className="text-slate-700 mt-2">
                <strong>Response Time:</strong> Within 24-48 hours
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
            <Link href="/shipping-policy" className="hover:text-primary-600">Shipping Policy</Link>
          </div>
          <p>&copy; {new Date().getFullYear()} Fomoa AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
