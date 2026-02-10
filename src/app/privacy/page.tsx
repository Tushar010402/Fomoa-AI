import Link from 'next/link'
import { Sparkles, Shield, Lock, Eye, Database, Globe, UserCheck } from 'lucide-react'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Fomoa AI Privacy Policy. Learn how we collect, use, and protect your personal information.',
  openGraph: {
    title: 'Privacy Policy | Fomoa AI',
    description: 'Learn how Fomoa AI collects, uses, and protects your personal information.',
    url: 'https://fomoa.cloud/privacy',
  },
  alternates: {
    canonical: 'https://fomoa.cloud/privacy',
  },
}

export default function PrivacyPolicyPage() {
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
            <Shield className="w-4 h-4" />
            Privacy
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Privacy Policy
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

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Introduction</h2>
            <p className="text-slate-600 mb-6">
              Fomoa AI (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) respects your privacy and is committed to protecting your
              personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your
              information when you use our AI services at fomoa.cloud.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Database className="w-6 h-6 text-primary-600" />
              Information We Collect
            </h2>

            <h3 className="text-xl font-semibold text-slate-800 mb-3">Personal Information</h3>
            <p className="text-slate-600 mb-4">
              We collect information that you provide directly to us:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li><strong>Account Information:</strong> Name, email address, and password when you register</li>
              <li><strong>Profile Information:</strong> Phone number, company details, job title (optional)</li>
              <li><strong>Payment Information:</strong> Billing details processed securely through Razorpay</li>
              <li><strong>Communication Data:</strong> Messages when you contact our support team</li>
            </ul>

            <h3 className="text-xl font-semibold text-slate-800 mb-3">Usage Information</h3>
            <p className="text-slate-600 mb-4">
              We automatically collect certain information when you use our services:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li><strong>Chat History:</strong> Conversations with our AI for service improvement</li>
              <li><strong>Usage Data:</strong> Features used, credits consumed, and interaction patterns</li>
              <li><strong>Device Information:</strong> Browser type, operating system, and device identifiers</li>
              <li><strong>Log Data:</strong> IP addresses, access times, and referring URLs</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Eye className="w-6 h-6 text-primary-600" />
              How We Use Your Information
            </h2>
            <p className="text-slate-600 mb-4">
              We use the collected information for the following purposes:
            </p>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-primary-500/5 rounded-xl border border-primary-200">
                <h4 className="font-semibold text-slate-800 mb-2">Service Delivery</h4>
                <ul className="text-slate-600 text-sm space-y-1">
                  <li>• Provide and maintain our AI services</li>
                  <li>• Process transactions and send receipts</li>
                  <li>• Manage your account and credits</li>
                </ul>
              </div>
              <div className="p-4 bg-primary-500/5 rounded-xl border border-primary-200">
                <h4 className="font-semibold text-slate-800 mb-2">Service Improvement</h4>
                <ul className="text-slate-600 text-sm space-y-1">
                  <li>• Improve AI model accuracy</li>
                  <li>• Develop new features</li>
                  <li>• Analyze usage patterns</li>
                </ul>
              </div>
              <div className="p-4 bg-primary-500/5 rounded-xl border border-primary-200">
                <h4 className="font-semibold text-slate-800 mb-2">Communication</h4>
                <ul className="text-slate-600 text-sm space-y-1">
                  <li>• Send service updates and alerts</li>
                  <li>• Respond to support requests</li>
                  <li>• Notify about policy changes</li>
                </ul>
              </div>
              <div className="p-4 bg-primary-500/5 rounded-xl border border-primary-200">
                <h4 className="font-semibold text-slate-800 mb-2">Security</h4>
                <ul className="text-slate-600 text-sm space-y-1">
                  <li>• Detect and prevent fraud</li>
                  <li>• Monitor for abuse and violations</li>
                  <li>• Ensure platform security</li>
                </ul>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Lock className="w-6 h-6 text-primary-600" />
              Data Storage and Security
            </h2>
            <p className="text-slate-600 mb-4">
              We implement robust security measures to protect your data:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li><strong>Encryption:</strong> AES-256 encryption for data at rest</li>
              <li><strong>Secure Transmission:</strong> TLS 1.3 for all data in transit</li>
              <li><strong>Access Controls:</strong> Role-based access with multi-factor authentication</li>
              <li><strong>Regular Audits:</strong> Security assessments and vulnerability testing</li>
              <li><strong>Data Centers:</strong> Secure cloud infrastructure with redundancy</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Globe className="w-6 h-6 text-primary-600" />
              Data Sharing and Disclosure
            </h2>
            <p className="text-slate-600 mb-4">
              We do not sell your personal information. We may share data in limited circumstances:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li><strong>Service Providers:</strong> Payment processors (Razorpay), cloud hosting, analytics</li>
              <li><strong>Legal Requirements:</strong> When required by law, court order, or government request</li>
              <li><strong>Business Transfers:</strong> In connection with mergers, acquisitions, or asset sales</li>
              <li><strong>With Consent:</strong> When you explicitly authorize sharing</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">AI Model Training</h2>
            <div className="mb-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
              <p className="text-slate-600">
                <strong>Important:</strong> Your conversations may be used to improve our AI models. We anonymize
                and aggregate this data. If you prefer your data not be used for training, please contact us at{' '}
                <a href="mailto:privacy@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                  privacy@fomoa.cloud
                </a>{' '}
                to opt out.
              </p>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <UserCheck className="w-6 h-6 text-primary-600" />
              Your Rights
            </h2>
            <p className="text-slate-600 mb-4">
              You have the following rights regarding your personal data:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li><strong>Access:</strong> Request a copy of your personal data</li>
              <li><strong>Correction:</strong> Update or correct inaccurate information</li>
              <li><strong>Deletion:</strong> Request deletion of your account and data</li>
              <li><strong>Export:</strong> Download your data in a portable format</li>
              <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
              <li><strong>Restriction:</strong> Limit how we process your data</li>
            </ul>
            <p className="text-slate-600 mb-6">
              To exercise any of these rights, contact us at{' '}
              <a href="mailto:privacy@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                privacy@fomoa.cloud
              </a>
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Data Retention</h2>
            <p className="text-slate-600 mb-6">
              We retain your data for as long as your account is active or as needed to provide services:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li><strong>Account Data:</strong> Retained until account deletion is requested</li>
              <li><strong>Chat History:</strong> Retained for 90 days (configurable in settings)</li>
              <li><strong>Payment Records:</strong> Retained for 7 years for tax/legal compliance</li>
              <li><strong>Inactive Accounts:</strong> Auto-deleted after 12 months of inactivity</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Cookies and Tracking</h2>
            <p className="text-slate-600 mb-4">
              We use cookies and similar technologies:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li><strong>Essential Cookies:</strong> Required for authentication and security</li>
              <li><strong>Preference Cookies:</strong> Remember your settings and preferences</li>
              <li><strong>Analytics Cookies:</strong> Understand how you use our services</li>
            </ul>
            <p className="text-slate-600 mb-6">
              You can manage cookie preferences in your browser settings.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Children&apos;s Privacy</h2>
            <p className="text-slate-600 mb-6">
              Fomoa AI is not intended for users under 13 years of age. We do not knowingly collect
              personal information from children. If you believe we have collected data from a child,
              please contact us immediately at{' '}
              <a href="mailto:privacy@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                privacy@fomoa.cloud
              </a>
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">International Data Transfers</h2>
            <p className="text-slate-600 mb-6">
              Your data may be transferred to and processed in countries other than India. We ensure
              appropriate safeguards are in place for such transfers in compliance with applicable
              data protection laws.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Third-Party Links</h2>
            <p className="text-slate-600 mb-6">
              Our service may contain links to third-party websites. We are not responsible for the
              privacy practices of these external sites. We encourage you to review their privacy
              policies before providing any personal information.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Changes to This Policy</h2>
            <p className="text-slate-600 mb-6">
              We may update this Privacy Policy from time to time. We will notify you of significant
              changes via email or through our service. Your continued use of Fomoa AI after changes
              constitutes acceptance of the updated policy.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">Contact Us</h2>
            <p className="text-slate-600">
              For privacy-related questions or concerns:
            </p>
            <div className="mt-4 p-4 bg-primary-500/5 rounded-xl border border-primary-200">
              <p className="text-slate-700">
                <strong>Privacy Officer</strong>
              </p>
              <p className="text-slate-700 mt-2">
                <strong>Email:</strong>{' '}
                <a href="mailto:privacy@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                  privacy@fomoa.cloud
                </a>
              </p>
              <p className="text-slate-700 mt-2">
                <strong>Address:</strong> Fomoa AI, Bangalore, Karnataka, India - 560001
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
