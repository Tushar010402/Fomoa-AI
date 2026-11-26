import Link from 'next/link'
import { Sparkles, Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with the Fomoa AI team. We are here to help with your questions, support requests, and feedback.',
  openGraph: {
    title: 'Contact Us | Fomoa AI',
    description: 'Get in touch with the Fomoa AI team for support and inquiries.',
    url: 'https://fomoa.cloud/contact',
  },
  alternates: {
    canonical: 'https://fomoa.cloud/contact',
  },
}

export default function ContactPage() {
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
            <MessageCircle className="w-4 h-4" />
            Contact Us
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Get in Touch
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Have questions or need support? We&apos;re here to help. Reach out to us through any of the channels below.
          </p>
        </div>
      </section>

      {/* Contact Info */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Details */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-royal-200 p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Contact Information</h2>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Email</h3>
                  <p className="text-slate-500">General Inquiries:</p>
                  <a href="mailto:support@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                    support@fomoa.cloud
                  </a>
                  <p className="text-slate-500 mt-2">Business Inquiries:</p>
                  <a href="mailto:business@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                    business@fomoa.cloud
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Phone</h3>
                  <p className="text-slate-500">Customer Support:</p>
                  <a href="tel:+919876543210" className="text-primary-600 hover:text-primary-700">
                    +91 98765 43210
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Address</h3>
                  <p className="text-slate-500">
                    Fomoa AI<br />
                    Bangalore, Karnataka<br />
                    India - 560001
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Business Hours</h3>
                  <p className="text-slate-500">
                    Monday - Friday: 9:00 AM - 6:00 PM IST<br />
                    Saturday: 10:00 AM - 4:00 PM IST<br />
                    Sunday: Closed
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Support Info */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-royal-200 p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">How Can We Help?</h2>

            <div className="space-y-6">
              <div className="p-4 bg-primary-500/5 rounded-xl border border-primary-200">
                <h3 className="font-semibold text-slate-800 mb-2">Technical Support</h3>
                <p className="text-slate-500 text-sm">
                  Having issues with our AI services? Our technical team is ready to assist you.
                </p>
              </div>

              <div className="p-4 bg-primary-500/5 rounded-xl border border-primary-200">
                <h3 className="font-semibold text-slate-800 mb-2">Billing Inquiries</h3>
                <p className="text-slate-500 text-sm">
                  Questions about your subscription, payments, or invoices? We&apos;ll help you sort it out.
                </p>
              </div>

              <div className="p-4 bg-primary-500/5 rounded-xl border border-primary-200">
                <h3 className="font-semibold text-slate-800 mb-2">Feature Requests</h3>
                <p className="text-slate-500 text-sm">
                  Have an idea to make Fomoa AI better? We love hearing from our users.
                </p>
              </div>

              <div className="p-4 bg-primary-500/5 rounded-xl border border-primary-200">
                <h3 className="font-semibold text-slate-800 mb-2">Partnership</h3>
                <p className="text-slate-500 text-sm">
                  Interested in partnering with Fomoa AI? Let&apos;s discuss opportunities.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <p className="text-slate-500 text-sm">
                Average response time: <span className="font-semibold text-primary-600">Within 24 hours</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-royal-200 py-8 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <div className="flex flex-wrap justify-center gap-4 mb-4">
            <Link href="/privacy" className="hover:text-primary-600">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-primary-600">Terms & Conditions</Link>
            <Link href="/refund-policy" className="hover:text-primary-600">Refund Policy</Link>
            <Link href="/shipping-policy" className="hover:text-primary-600">Shipping Policy</Link>
          </div>
          <p>&copy; {new Date().getFullYear()} Fomoa AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
