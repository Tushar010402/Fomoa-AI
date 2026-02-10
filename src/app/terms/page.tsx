import Link from 'next/link'
import { Sparkles, FileText, Shield, AlertTriangle } from 'lucide-react'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: 'Fomoa AI Terms and Conditions. Read our terms of service before using our AI platform.',
  openGraph: {
    title: 'Terms and Conditions | Fomoa AI',
    description: 'Fomoa AI Terms and Conditions for using our AI services.',
    url: 'https://fomoa.cloud/terms',
  },
  alternates: {
    canonical: 'https://fomoa.cloud/terms',
  },
}

export default function TermsPage() {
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
            <FileText className="w-4 h-4" />
            Legal
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Terms and Conditions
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

            <h2 className="text-2xl font-bold text-slate-800 mb-4">1. Acceptance of Terms</h2>
            <p className="text-slate-600 mb-6">
              By accessing or using Fomoa AI services at fomoa.cloud (&quot;Service&quot;), you agree to be bound by these
              Terms and Conditions (&quot;Terms&quot;). If you do not agree to these Terms, please do not use our Service.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">2. Description of Service</h2>
            <p className="text-slate-600 mb-6">
              Fomoa AI provides artificial intelligence services including but not limited to:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>AI Chat Assistant for text-based conversations</li>
              <li>Vision AI for image analysis and understanding</li>
              <li>Text-to-Speech and Speech-to-Text services</li>
              <li>AI-powered presentation generation</li>
              <li>Developer API for integrating AI capabilities</li>
              <li>Vibe Coding platform for AI-assisted development</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">3. User Accounts</h2>
            <p className="text-slate-600 mb-4">
              To access certain features of the Service, you must create an account. You agree to:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>Provide accurate, current, and complete information during registration</li>
              <li>Maintain and update your information to keep it accurate</li>
              <li>Keep your password secure and confidential</li>
              <li>Notify us immediately of any unauthorized access to your account</li>
              <li>Be responsible for all activities that occur under your account</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">4. Credits and Payments</h2>
            <p className="text-slate-600 mb-4">
              Fomoa AI operates on a credit-based system:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 mb-6">
              <li>New users receive 10 free credits upon registration</li>
              <li>Additional credits can be purchased through our platform</li>
              <li>Credits are consumed based on service usage (AI chat, image analysis, etc.)</li>
              <li>All payments are processed securely through Razorpay</li>
              <li>Prices are in Indian Rupees (INR) and include applicable taxes</li>
              <li>Credits are non-transferable between accounts</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">5. Acceptable Use Policy</h2>
            <div className="mb-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span className="font-semibold text-slate-800">Prohibited Activities</span>
              </div>
              <p className="text-slate-600 mb-3">You agree NOT to use the Service to:</p>
              <ul className="list-disc list-inside text-slate-600 space-y-1 text-sm">
                <li>Generate illegal, harmful, or offensive content</li>
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe on intellectual property rights</li>
                <li>Harass, abuse, or harm others</li>
                <li>Spread malware or engage in hacking activities</li>
                <li>Generate spam or unsolicited communications</li>
                <li>Attempt to reverse engineer our AI systems</li>
                <li>Circumvent usage limits or security measures</li>
                <li>Create content involving minors inappropriately</li>
                <li>Impersonate others or misrepresent your identity</li>
              </ul>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">6. Intellectual Property</h2>
            <p className="text-slate-600 mb-4">
              <strong>Our Content:</strong> All content, features, and functionality of Fomoa AI (including but not
              limited to software, code, designs, graphics, and documentation) are owned by Fomoa AI and are
              protected by intellectual property laws.
            </p>
            <p className="text-slate-600 mb-6">
              <strong>Your Content:</strong> You retain ownership of the content you input into our Service. By using
              our Service, you grant us a limited license to process your content solely for providing the Service.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">7. AI-Generated Content</h2>
            <p className="text-slate-600 mb-6">
              Content generated by our AI services is provided &quot;as is.&quot; While we strive for accuracy, AI-generated
              content may contain errors or inaccuracies. You are responsible for reviewing and verifying any
              AI-generated content before use. We do not guarantee the accuracy, completeness, or suitability of
              AI-generated content for any purpose.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">8. Privacy</h2>
            <p className="text-slate-600 mb-6">
              Your privacy is important to us. Please review our{' '}
              <Link href="/privacy" className="text-primary-600 hover:text-primary-700">Privacy Policy</Link>
              {' '}to understand how we collect, use, and protect your information.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">9. Limitation of Liability</h2>
            <div className="mb-6 p-4 bg-slate-100 rounded-xl">
              <p className="text-slate-600 text-sm">
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, FOMOA AI SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
                SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, DATA,
                USE, OR OTHER INTANGIBLE LOSSES, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF THE SERVICE.
              </p>
            </div>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">10. Service Availability</h2>
            <p className="text-slate-600 mb-6">
              We strive to provide uninterrupted access to our Service. However, we do not guarantee that the
              Service will be available at all times. We may suspend or terminate the Service for maintenance,
              updates, or other reasons without prior notice.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">11. Termination</h2>
            <p className="text-slate-600 mb-6">
              We may suspend or terminate your account at any time for violation of these Terms or for any other
              reason at our discretion. Upon termination, your right to use the Service will immediately cease.
              Any unused credits may be forfeited upon termination for Terms violation.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">12. Modifications to Terms</h2>
            <p className="text-slate-600 mb-6">
              We reserve the right to modify these Terms at any time. We will notify users of significant changes
              via email or through the Service. Your continued use of the Service after such modifications
              constitutes acceptance of the updated Terms.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">13. Governing Law</h2>
            <p className="text-slate-600 mb-6">
              These Terms shall be governed by and construed in accordance with the laws of India. Any disputes
              arising from these Terms shall be subject to the exclusive jurisdiction of the courts in Bangalore,
              Karnataka, India.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">14. Severability</h2>
            <p className="text-slate-600 mb-6">
              If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions
              shall continue in full force and effect.
            </p>

            <h2 className="text-2xl font-bold text-slate-800 mb-4">15. Contact Us</h2>
            <p className="text-slate-600">
              If you have any questions about these Terms, please contact us at:
            </p>
            <div className="mt-4 p-4 bg-primary-500/5 rounded-xl border border-primary-200">
              <p className="text-slate-700">
                <strong>Email:</strong>{' '}
                <a href="mailto:legal@fomoa.cloud" className="text-primary-600 hover:text-primary-700">
                  legal@fomoa.cloud
                </a>
              </p>
              <p className="text-slate-700 mt-2">
                <strong>Address:</strong> Fomoa AI, Bangalore, Karnataka, India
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
            <Link href="/refund-policy" className="hover:text-primary-600">Refund Policy</Link>
            <Link href="/shipping-policy" className="hover:text-primary-600">Shipping Policy</Link>
          </div>
          <p>&copy; {new Date().getFullYear()} Fomoa AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
