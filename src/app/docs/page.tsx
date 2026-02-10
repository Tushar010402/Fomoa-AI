'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Sparkles, Cpu, Mic, Volume2, Presentation, Globe, Image, Zap, Server, Gauge, Download, FileText } from 'lucide-react'
import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, HeadingLevel, WidthType, BorderStyle, AlignmentType, ShadingType, VerticalAlign, convertInchesToTwip, PageOrientation } from 'docx'
import { saveAs } from 'file-saver'

type TabType = 'overview' | 'authentication' | 'endpoints' | 'examples' | 'infrastructure' | 'pricing' | 'errors'

export default function DocsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('overview')

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'authentication', label: 'Authentication' },
    { id: 'endpoints', label: 'Endpoints' },
    { id: 'examples', label: 'Examples' },
    { id: 'infrastructure', label: 'Infrastructure' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'errors', label: 'Errors' },
  ]

  return (
    <div className="min-h-screen bg-royal-50">
      {/* Header - Glass style */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-royal-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl blur-md opacity-50 group-hover:opacity-70 transition-opacity" />
                <div className="relative w-9 h-9 bg-gradient-to-br from-primary-400 to-accent-violet rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-5 h-5 text-slate-800" />
                </div>
              </div>
              <span className="text-lg sm:text-xl font-bold text-slate-800">Fomoa AI</span>
              <span className="px-2 py-0.5 bg-primary-500/20 text-primary-400 text-xs rounded-full font-medium">
                2.0
              </span>
            </Link>
            {/* SEO Links - Hidden visually */}
            <div className="sr-only">
              <Link href="/blog">Blog</Link>
              <Link href="/docs">Documentation</Link>
            </div>
            <nav className="flex items-center gap-1 sm:gap-2">
              <Link href="/dashboard" className="px-3 py-2 min-h-[40px] flex items-center text-slate-500 hover:text-slate-800 hover:bg-royal-100 rounded-xl transition-all text-sm font-medium">
                Dashboard
              </Link>
              <Link href="/chat" className="px-3 py-2 min-h-[40px] flex items-center text-slate-500 hover:text-slate-800 hover:bg-royal-100 rounded-xl transition-all text-sm font-medium">
                Chat
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Hero Section */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">API Documentation</h1>
            <span className="px-3 py-1 bg-accent-lime/10 text-accent-lime text-xs sm:text-sm rounded-full font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 bg-accent-lime rounded-full animate-pulse"></span>
              T4 GPU Powered
            </span>
          </div>
          <p className="text-slate-500 text-base sm:text-lg max-w-3xl">
            Integrate Fomoa AI 2.0 into your applications with our OpenAI-compatible API.
            Powered by NVIDIA T4 GPU for ~3 second response times.
          </p>
        </div>

        {/* Feature Badges */}
        <div className="flex flex-wrap gap-2 sm:gap-3 mb-6 sm:mb-8">
          <FeatureBadge icon={<Cpu className="w-4 h-4" />} label="T4 GPU" />
          <FeatureBadge icon={<Zap className="w-4 h-4" />} label="~3s Response" />
          <FeatureBadge icon={<Image className="w-4 h-4" />} label="Vision" />
          <FeatureBadge icon={<Mic className="w-4 h-4" />} label="Voice Input" />
          <FeatureBadge icon={<Volume2 className="w-4 h-4" />} label="Text-to-Speech" />
          <FeatureBadge icon={<Presentation className="w-4 h-4" />} label="PPT Generation" />
          <FeatureBadge icon={<Globe className="w-4 h-4" />} label="Hindi Support" />
        </div>

        {/* Tabs - Modern pill style */}
        <div className="flex gap-1.5 sm:gap-2 mb-6 sm:mb-8 p-1.5 bg-royal-100/50 backdrop-blur-sm rounded-2xl overflow-x-auto scrollbar-hide border border-royal-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 sm:px-4 py-2.5 min-h-[44px] rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-slate-800 shadow-lg shadow-primary-500/25'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-royal-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="prose prose-invert max-w-none">
          {activeTab === 'overview' && <OverviewSection />}
          {activeTab === 'authentication' && <AuthenticationSection />}
          {activeTab === 'endpoints' && <EndpointsSection />}
          {activeTab === 'examples' && <ExamplesSection />}
          {activeTab === 'infrastructure' && <InfrastructureSection />}
          {activeTab === 'pricing' && <PricingSection />}
          {activeTab === 'errors' && <ErrorsSection />}
        </div>
      </div>
    </div>
  )
}

function FeatureBadge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-royal-100 border border-royal-200 rounded-full text-sm text-slate-500">
      <span className="text-primary-400">{icon}</span>
      {label}
    </div>
  )
}

function OverviewSection() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Introduction</h2>
        <p className="text-slate-500">
          The Fomoa AI 2.0 API provides access to our powerful GPU-accelerated vision-language model.
          Powered by NVIDIA T4 GPU, enjoy blazing fast ~3 second response times. Our API is fully
          compatible with the OpenAI Chat Completions API format, making it easy to integrate with
          existing applications and SDKs.
        </p>
      </section>

      {/* Performance Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard value="~3s" label="Response Time" />
        <StatCard value="T4 GPU" label="Acceleration" />
        <StatCard value="128K" label="Context Window" />
        <StatCard value="₹49" label="Per Million Tokens" />
      </section>

      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Key Features</h3>
        <ul className="list-disc list-inside text-slate-500 space-y-2">
          <li><strong className="text-primary-400">GPU-Accelerated</strong> - NVIDIA T4 GPU for ~3 second inference</li>
          <li><strong className="text-primary-400">Vision Capabilities</strong> - Analyze images, documents, and screenshots</li>
          <li><strong className="text-primary-400">Voice Input</strong> - Built-in speech recognition (Web Speech API)</li>
          <li><strong className="text-primary-400">Text-to-Speech</strong> - Listen to AI responses read aloud</li>
          <li><strong className="text-primary-400">PPT Generation</strong> - Create professional presentations via API</li>
          <li><strong className="text-primary-400">Hindi Support</strong> - Full Hindi language understanding</li>
          <li><strong className="text-primary-400">Streaming</strong> - Real-time streaming responses</li>
          <li><strong className="text-primary-400">OpenAI Compatible</strong> - Drop-in replacement for OpenAI SDK</li>
        </ul>
      </section>

      <section>
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Base URL</h3>
        <code className="block bg-royal-100 p-4 rounded-lg text-green-400 border border-royal-200">
          https://fomoa.cloud/api/v1
        </code>
      </section>

      <section>
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Quick Start</h3>
        <div className="bg-royal-100 rounded-lg p-4 border border-royal-200">
          <pre className="text-sm text-slate-500 overflow-x-auto">
{`curl https://fomoa.cloud/api/v1/chat \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{
    "model": "fomoa-vision-2.0",
    "messages": [
      {"role": "user", "content": "Hello, who are you?"}
    ]
  }'`}
          </pre>
        </div>
      </section>

      {/* What's New in 2.0 */}
      <section className="bg-gradient-to-r from-primary-600/20 to-purple-600/20 rounded-lg p-6 border border-primary-500/30">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">What's New in Fomoa AI 2.0</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <Cpu className="w-5 h-5 text-primary-400 mt-0.5" />
            <div>
              <p className="text-slate-800 font-medium">NVIDIA T4 GPU</p>
              <p className="text-slate-500 text-sm">Inference powered by 16GB VRAM GPU</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mic className="w-5 h-5 text-primary-400 mt-0.5" />
            <div>
              <p className="text-slate-800 font-medium">Voice Commands</p>
              <p className="text-slate-500 text-sm">Speak to chat with voice recognition</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Volume2 className="w-5 h-5 text-primary-400 mt-0.5" />
            <div>
              <p className="text-slate-800 font-medium">Text-to-Speech</p>
              <p className="text-slate-500 text-sm">Listen to AI responses read aloud</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Presentation className="w-5 h-5 text-primary-400 mt-0.5" />
            <div>
              <p className="text-slate-800 font-medium">PPT Generation</p>
              <p className="text-slate-500 text-sm">Create presentations via API</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-primary-400 mt-0.5" />
            <div>
              <p className="text-slate-800 font-medium">Hindi Language</p>
              <p className="text-slate-500 text-sm">Full Hindi language support</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-primary-400 mt-0.5" />
            <div>
              <p className="text-slate-800 font-medium">~3s Response</p>
              <p className="text-slate-500 text-sm">Lightning fast GPU inference</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center p-4 bg-royal-100/50 rounded-xl border border-royal-200">
      <div className="text-2xl font-bold text-slate-800">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  )
}

function AuthenticationSection() {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Authentication</h2>
        <p className="text-slate-500 mb-4">
          All API requests require authentication using an API key. You can generate API keys from
          your <Link href="/dashboard" className="text-primary-400 hover:underline">Dashboard</Link>.
        </p>
      </section>

      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Using Your API Key</h3>
        <p className="text-slate-500 mb-4">
          Include your API key in the <code className="bg-slate-700 text-slate-100 px-2 py-1 rounded">Authorization</code> header:
        </p>
        <code className="block bg-white p-4 rounded-lg text-green-400">
          Authorization: Bearer fomoa_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
        </code>
      </section>

      <section className="bg-yellow-900/30 border border-yellow-600/50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-400 mb-3">Security Best Practices</h3>
        <ul className="list-disc list-inside text-slate-500 space-y-2">
          <li>Never expose your API key in client-side code</li>
          <li>Use environment variables to store keys</li>
          <li>Rotate keys periodically for enhanced security</li>
          <li>Use separate keys for development and production</li>
          <li>Monitor usage in your dashboard for anomalies</li>
        </ul>
      </section>

      <section>
        <h3 className="text-lg font-semibold text-slate-800 mb-3">API Key Format</h3>
        <p className="text-slate-500">
          Fomoa AI API keys follow this format:
        </p>
        <code className="block bg-royal-100 p-4 rounded-lg text-green-400 mt-2 border border-royal-200">
          fomoa_[32 character alphanumeric string]
        </code>
      </section>
    </div>
  )
}

function EndpointsSection() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">API Endpoints</h2>
      </section>

      {/* Chat Completions */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <div className="flex items-center gap-3 mb-4">
          <span className="bg-green-600 text-slate-800 px-2 py-1 rounded text-sm font-mono">POST</span>
          <code className="text-slate-800 text-lg">/api/v1/chat</code>
        </div>
        <p className="text-slate-500 mb-4">
          Creates a chat completion. Supports both streaming and non-streaming responses.
          GPU-accelerated for ~3 second response times.
        </p>

        <h4 className="text-slate-800 font-semibold mb-2">Request Body</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-2 text-slate-500">Parameter</th>
                <th className="text-left py-2 text-slate-500">Type</th>
                <th className="text-left py-2 text-slate-500">Required</th>
                <th className="text-left py-2 text-slate-500">Description</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-2"><code>model</code></td>
                <td className="py-2">string</td>
                <td className="py-2">No</td>
                <td className="py-2">Model to use. Default: <code className="text-primary-400">fomoa-vision-2.0</code></td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-2"><code>messages</code></td>
                <td className="py-2">array</td>
                <td className="py-2">Yes</td>
                <td className="py-2">Array of message objects with role and content</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-2"><code>stream</code></td>
                <td className="py-2">boolean</td>
                <td className="py-2">No</td>
                <td className="py-2">Enable streaming responses. Default: false</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-2"><code>temperature</code></td>
                <td className="py-2">number</td>
                <td className="py-2">No</td>
                <td className="py-2">Sampling temperature (0-2). Default: 0.7</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-2"><code>max_tokens</code></td>
                <td className="py-2">integer</td>
                <td className="py-2">No</td>
                <td className="py-2">Maximum tokens to generate</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 className="text-slate-800 font-semibold mt-6 mb-2">Message Object</h4>
        <div className="bg-white p-4 rounded-lg">
          <pre className="text-sm text-slate-500">
{`{
  "role": "user" | "assistant" | "system",
  "content": "string" | [
    { "type": "text", "text": "string" },
    { "type": "image_url", "image_url": { "url": "data:image/jpeg;base64,..." } }
  ]
}`}
          </pre>
        </div>

        <h4 className="text-slate-800 font-semibold mt-6 mb-2">Response</h4>
        <div className="bg-white p-4 rounded-lg">
          <pre className="text-sm text-slate-500">
{`{
  "id": "chatcmpl-1704567890123",
  "object": "chat.completion",
  "created": 1704567890,
  "model": "fomoa-vision-2.0",
  "choices": [{
    "index": 0,
    "message": {
      "role": "assistant",
      "content": "Hello! I'm Fomoa AI 2.0..."
    },
    "finish_reason": "stop"
  }],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 50,
    "total_tokens": 60
  }
}`}
          </pre>
        </div>
      </section>

      {/* PPT Generation Endpoint */}
      <section className="bg-royal-100 rounded-lg p-6 border border-primary-500/30">
        <div className="flex items-center gap-3 mb-2">
          <span className="bg-green-600 text-slate-800 px-2 py-1 rounded text-sm font-mono">POST</span>
          <code className="text-slate-800 text-lg">/api/generate/ppt</code>
          <span className="px-2 py-0.5 bg-primary-500/20 text-primary-400 text-xs rounded-full">NEW</span>
        </div>
        <p className="text-slate-500 mb-4">
          Generate professional PowerPoint presentations using AI. Returns a downloadable .pptx file.
        </p>

        <h4 className="text-slate-800 font-semibold mb-2">Request Body</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-2 text-slate-500">Parameter</th>
                <th className="text-left py-2 text-slate-500">Type</th>
                <th className="text-left py-2 text-slate-500">Required</th>
                <th className="text-left py-2 text-slate-500">Description</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-2"><code>topic</code></td>
                <td className="py-2">string</td>
                <td className="py-2">Yes</td>
                <td className="py-2">The topic for the presentation</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-2"><code>slideCount</code></td>
                <td className="py-2">integer</td>
                <td className="py-2">No</td>
                <td className="py-2">Number of slides (3-20). Default: 5</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-2"><code>style</code></td>
                <td className="py-2">string</td>
                <td className="py-2">No</td>
                <td className="py-2">Style: "professional", "creative", "minimal". Default: "professional"</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 className="text-slate-800 font-semibold mt-6 mb-2">Example Request</h4>
        <div className="bg-white p-4 rounded-lg">
          <pre className="text-sm text-slate-500">
{`curl -X POST https://fomoa.cloud/api/generate/ppt \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{
    "topic": "Introduction to Machine Learning",
    "slideCount": 8,
    "style": "professional"
  }' --output presentation.pptx`}
          </pre>
        </div>

        <h4 className="text-slate-800 font-semibold mt-6 mb-2">Response</h4>
        <p className="text-slate-500 mb-2">
          Returns a binary .pptx file with Content-Type: <code>application/vnd.openxmlformats-officedocument.presentationml.presentation</code>
        </p>
      </section>

      {/* PPT Preview Endpoint */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <div className="flex items-center gap-3 mb-2">
          <span className="bg-blue-600 text-slate-800 px-2 py-1 rounded text-sm font-mono">PUT</span>
          <code className="text-slate-800 text-lg">/api/generate/ppt</code>
          <span className="px-2 py-0.5 bg-primary-500/20 text-primary-400 text-xs rounded-full">NEW</span>
        </div>
        <p className="text-slate-500 mb-4">
          Preview presentation content as JSON before downloading. Useful for validating content.
        </p>

        <h4 className="text-slate-800 font-semibold mt-4 mb-2">Response</h4>
        <div className="bg-white p-4 rounded-lg">
          <pre className="text-sm text-slate-500">
{`{
  "preview": {
    "title": "Introduction to Machine Learning",
    "slides": [
      {
        "layout": "title",
        "title": "Introduction to Machine Learning",
        "subtitle": "A Beginner's Guide"
      },
      {
        "layout": "content",
        "title": "What is Machine Learning?",
        "bullets": [
          "Subset of artificial intelligence",
          "Systems learn from data",
          "Improve without explicit programming"
        ]
      }
    ]
  }
}`}
          </pre>
        </div>
      </section>

      {/* Models */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Available Models</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-2 text-slate-500">Model</th>
                <th className="text-left py-2 text-slate-500">Context</th>
                <th className="text-left py-2 text-slate-500">Vision</th>
                <th className="text-left py-2 text-slate-500">GPU</th>
                <th className="text-left py-2 text-slate-500">Description</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200 bg-primary-500/10">
                <td className="py-2"><code className="text-primary-400">fomoa-vision-2.0</code></td>
                <td className="py-2">128K tokens</td>
                <td className="py-2 text-green-400">Yes</td>
                <td className="py-2 text-green-400">T4</td>
                <td className="py-2">Latest model with GPU acceleration, Hindi support</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-2"><code>fomoa-vision-1.5</code></td>
                <td className="py-2">128K tokens</td>
                <td className="py-2 text-green-400">Yes</td>
                <td className="py-2 text-green-400">T4</td>
                <td className="py-2">Previous version (maps to 2.0)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-slate-500 text-sm mt-4">
          Note: All model requests are processed on NVIDIA T4 GPU with ~3 second response times.
        </p>
      </section>
    </div>
  )
}

function ExamplesSection() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Integration Examples</h2>
      </section>

      {/* cURL */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">cURL</h3>
        <div className="bg-white p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm text-slate-500">
{`curl https://fomoa.cloud/api/v1/chat \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{
    "model": "fomoa-vision-2.0",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "What is the capital of France?"}
    ],
    "temperature": 0.7
  }'`}
          </pre>
        </div>
      </section>

      {/* Python */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Python (OpenAI SDK)</h3>
        <div className="bg-white p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm text-slate-500">
{`from openai import OpenAI

client = OpenAI(
    api_key="YOUR_API_KEY",
    base_url="https://fomoa.cloud/api/v1"
)

response = client.chat.completions.create(
    model="fomoa-vision-2.0",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "What is the capital of France?"}
    ],
    temperature=0.7
)

print(response.choices[0].message.content)`}
          </pre>
        </div>
      </section>

      {/* Python with Image */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Python - Image Analysis</h3>
        <div className="bg-white p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm text-slate-500">
{`import base64
from openai import OpenAI

client = OpenAI(
    api_key="YOUR_API_KEY",
    base_url="https://fomoa.cloud/api/v1"
)

# Read and encode image
with open("image.jpg", "rb") as f:
    image_data = base64.b64encode(f.read()).decode()

response = client.chat.completions.create(
    model="fomoa-vision-2.0",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "What do you see in this image?"},
                {
                    "type": "image_url",
                    "image_url": {
                        "url": f"data:image/jpeg;base64,{image_data}"
                    }
                }
            ]
        }
    ]
)

print(response.choices[0].message.content)`}
          </pre>
        </div>
      </section>

      {/* Python - Hindi */}
      <section className="bg-royal-100 rounded-lg p-6 border border-primary-500/30">
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-lg font-semibold text-slate-800">Python - Hindi Language</h3>
          <span className="px-2 py-0.5 bg-primary-500/20 text-primary-400 text-xs rounded-full">NEW</span>
        </div>
        <div className="bg-white p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm text-slate-500">
{`from openai import OpenAI

client = OpenAI(
    api_key="YOUR_API_KEY",
    base_url="https://fomoa.cloud/api/v1"
)

# Chat in Hindi
response = client.chat.completions.create(
    model="fomoa-vision-2.0",
    messages=[
        {"role": "user", "content": "मुझे भारत के बारे में बताओ"}
    ]
)

print(response.choices[0].message.content)
# Output: भारत एक विविधताओं से भरा देश है...`}
          </pre>
        </div>
      </section>

      {/* JavaScript/Node.js */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">JavaScript / Node.js</h3>
        <div className="bg-white p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm text-slate-500">
{`import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: 'YOUR_API_KEY',
  baseURL: 'https://fomoa.cloud/api/v1'
});

async function chat() {
  const response = await client.chat.completions.create({
    model: 'fomoa-vision-2.0',
    messages: [
      { role: 'system', content: 'You are a helpful assistant.' },
      { role: 'user', content: 'What is the capital of France?' }
    ],
    temperature: 0.7
  });

  console.log(response.choices[0].message.content);
}

chat();`}
          </pre>
        </div>
      </section>

      {/* Streaming */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Streaming Response (Python)</h3>
        <div className="bg-white p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm text-slate-500">
{`from openai import OpenAI

client = OpenAI(
    api_key="YOUR_API_KEY",
    base_url="https://fomoa.cloud/api/v1"
)

stream = client.chat.completions.create(
    model="fomoa-vision-2.0",
    messages=[
        {"role": "user", "content": "Write a short poem about AI"}
    ],
    stream=True
)

for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="", flush=True)`}
          </pre>
        </div>
      </section>

      {/* PPT Generation */}
      <section className="bg-royal-100 rounded-lg p-6 border border-primary-500/30">
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-lg font-semibold text-slate-800">PPT Generation (Python)</h3>
          <span className="px-2 py-0.5 bg-primary-500/20 text-primary-400 text-xs rounded-full">NEW</span>
        </div>
        <div className="bg-white p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm text-slate-500">
{`import requests

API_KEY = "YOUR_API_KEY"

response = requests.post(
    "https://fomoa.cloud/api/generate/ppt",
    headers={
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    },
    json={
        "topic": "Introduction to Machine Learning",
        "slideCount": 8,
        "style": "professional"
    }
)

# Save the presentation
with open("presentation.pptx", "wb") as f:
    f.write(response.content)

print("Presentation saved!")`}
          </pre>
        </div>
      </section>

      {/* PPT Generation JavaScript */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">PPT Generation (JavaScript)</h3>
        <div className="bg-white p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm text-slate-500">
{`const response = await fetch('https://fomoa.cloud/api/generate/ppt', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    topic: 'Introduction to Machine Learning',
    slideCount: 8,
    style: 'professional'
  })
});

const blob = await response.blob();
const url = URL.createObjectURL(blob);

// Download the file
const a = document.createElement('a');
a.href = url;
a.download = 'presentation.pptx';
a.click();`}
          </pre>
        </div>
      </section>
    </div>
  )
}

// Helper function to create styled tables for docx
function createStyledTable(data: string[][], highlightLastCol = false) {
  const borderStyle = {
    style: BorderStyle.SINGLE,
    size: 1,
    color: "CCCCCC",
  }

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: data.map((row, rowIndex) =>
      new TableRow({
        tableHeader: rowIndex === 0,
        children: row.map((cell, colIndex) => {
          const isHeader = rowIndex === 0
          const isLastCol = colIndex === row.length - 1

          return new TableCell({
            children: [new Paragraph({
              children: [new TextRun({
                text: cell,
                bold: isHeader || (highlightLastCol && isLastCol && rowIndex > 0),
                size: isHeader ? 22 : 20,
                font: "Arial",
                color: isHeader ? "FFFFFF" : (highlightLastCol && isLastCol && rowIndex > 0 ? "16A34A" : "333333"),
              })],
              spacing: { before: 60, after: 60 },
            })],
            shading: {
              fill: isHeader ? "4F46E5" : (rowIndex % 2 === 0 ? "F9FAFB" : "FFFFFF"),
              type: ShadingType.CLEAR,
            },
            verticalAlign: VerticalAlign.CENTER,
            margins: {
              top: convertInchesToTwip(0.05),
              bottom: convertInchesToTwip(0.05),
              left: convertInchesToTwip(0.1),
              right: convertInchesToTwip(0.1),
            },
            borders: {
              top: borderStyle,
              bottom: borderStyle,
              left: borderStyle,
              right: borderStyle,
            },
          })
        }),
      })
    ),
  })
}

function InfrastructureSection() {
  const [isDownloading, setIsDownloading] = useState(false)

  const generateDocx = async () => {
    setIsDownloading(true)
    try {
      const doc = new Document({
        styles: {
          paragraphStyles: [
            {
              id: "Title",
              name: "Title",
              basedOn: "Normal",
              next: "Normal",
              run: {
                size: 56,
                bold: true,
                color: "1F2937",
                font: "Arial",
              },
              paragraph: {
                spacing: { after: 200 },
              },
            },
            {
              id: "Heading1",
              name: "Heading 1",
              basedOn: "Normal",
              next: "Normal",
              run: {
                size: 32,
                bold: true,
                color: "4F46E5",
                font: "Arial",
              },
              paragraph: {
                spacing: { before: 400, after: 200 },
              },
            },
          ],
        },
        sections: [{
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(0.75),
                right: convertInchesToTwip(0.75),
                bottom: convertInchesToTwip(0.75),
                left: convertInchesToTwip(0.75),
              },
            },
          },
          children: [
            // Title
            new Paragraph({
              children: [
                new TextRun({
                  text: "Fomoa AI 2.0",
                  bold: true,
                  size: 56,
                  color: "4F46E5",
                  font: "Arial",
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 100 },
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: "Infrastructure Comparison Report",
                  bold: true,
                  size: 36,
                  color: "1F2937",
                  font: "Arial",
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`,
                  size: 20,
                  color: "6B7280",
                  font: "Arial",
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 400 },
            }),

            // Divider line
            new Paragraph({
              border: {
                bottom: { style: BorderStyle.SINGLE, size: 6, color: "E5E7EB" },
              },
              spacing: { after: 400 },
            }),

            // Overview Section
            new Paragraph({
              children: [
                new TextRun({ text: "Overview", bold: true, size: 32, color: "4F46E5", font: "Arial" }),
              ],
              spacing: { before: 200, after: 200 },
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: "Fomoa AI 2.0 is powered by GPU-accelerated infrastructure. This document compares our previous CPU-based server with our current GCP T4 GPU server to highlight the significant performance improvements achieved through this migration.",
                  size: 22,
                  color: "374151",
                  font: "Arial",
                }),
              ],
              spacing: { after: 400 },
            }),

            // Hardware Specifications
            new Paragraph({
              children: [
                new TextRun({ text: "1. Hardware Specifications", bold: true, size: 28, color: "4F46E5", font: "Arial" }),
              ],
              spacing: { before: 300, after: 200 },
            }),
            createStyledTable([
              ["Specification", "Previous Server (CPU)", "Current Server (T4 GPU)"],
              ["Platform", "Dedicated Server", "Google Cloud Platform"],
              ["Instance Type", "Bare Metal", "n1-standard-2 + Tesla T4"],
              ["CPU Model", "AMD EPYC 9354P", "Intel Xeon @ 2.20GHz"],
              ["CPU Cores", "8 Cores", "2 vCPUs"],
              ["RAM", "32 GB", "7.5 GB ECC DDR4"],
              ["GPU", "None", "NVIDIA Tesla T4"],
              ["GPU Memory (VRAM)", "N/A", "15 GB GDDR6"],
              ["CUDA Version", "N/A", "12.2"],
              ["Storage", "387 GB SSD", "100 GB SSD"],
              ["Region", "—", "Singapore"],
              ["Operating System", "Linux", "Debian 12"],
            ]),

            // Performance Comparison
            new Paragraph({
              children: [
                new TextRun({ text: "2. Performance Comparison (Qwen2.5)", bold: true, size: 28, color: "4F46E5", font: "Arial" }),
              ],
              spacing: { before: 400, after: 200 },
            }),
            createStyledTable([
              ["Metric", "Previous (CPU)", "Current (T4 GPU)", "Improvement"],
              ["Inference Speed", "2-4 tokens/sec", "25-40 tokens/sec", "10-15x faster"],
              ["Time to First Token", "3-8 seconds", "0.3-0.8 seconds", "10x faster"],
              ["Context Loading", "15-30 seconds", "2-5 seconds", "6x faster"],
              ["Response Latency", "8-15 seconds", "1-3 seconds", "5-8x faster"],
              ["Memory Usage", "~20 GB RAM", "~5.5 GB VRAM", "GPU offloaded"],
              ["CPU Utilization", "100%", "10-20%", "80% reduction"],
              ["Concurrent Users", "1-2 max", "3-5 users", "2-3x capacity"],
            ], true),

            // Model Variants
            new Paragraph({
              children: [
                new TextRun({ text: "3. Model Variants Compatibility", bold: true, size: 28, color: "4F46E5", font: "Arial" }),
              ],
              spacing: { before: 400, after: 200 },
            }),
            createStyledTable([
              ["Model Variant", "Previous (32GB RAM)", "Current (15GB VRAM)"],
              ["Qwen2.5-3B", "Works (slow)", "Excellent"],
              ["Qwen2.5-7B", "Works (very slow)", "Good"],
              ["Qwen2.5-7B-Instruct", "Works (very slow)", "Good (Current)"],
              ["Qwen2.5-14B", "Memory pressure", "Q4 quantization"],
              ["Qwen2.5-32B", "Not viable", "Q4 quantization"],
              ["Qwen2.5-72B", "Not viable", "Not viable"],
            ]),

            // Resource Utilization
            new Paragraph({
              children: [
                new TextRun({ text: "4. Resource Utilization", bold: true, size: 28, color: "4F46E5", font: "Arial" }),
              ],
              spacing: { before: 400, after: 200 },
            }),
            createStyledTable([
              ["Resource", "Previous Server", "Current T4 Server"],
              ["Memory (Idle)", "~500 MB RAM", "200 MB + 5.5 GB VRAM"],
              ["Memory (Active)", "20-25 GB RAM", "1 GB + 8-12 GB VRAM"],
              ["Model Load Time", "30-60 seconds", "5-15 seconds"],
              ["Power Consumption", "~150W", "27W GPU"],
              ["Thermal Risk", "Medium", "Low"],
            ]),

            // Cost vs Performance
            new Paragraph({
              children: [
                new TextRun({ text: "5. Cost vs Performance Analysis", bold: true, size: 28, color: "4F46E5", font: "Arial" }),
              ],
              spacing: { before: 400, after: 200 },
            }),
            createStyledTable([
              ["Factor", "Previous Server", "Current T4 Server", "Winner"],
              ["Monthly Cost", "$50-100", "$250-350", "Previous"],
              ["Performance/Dollar", "Low", "High", "T4"],
              ["User Experience", "Slow (3-15s)", "Fast (1-3s)", "T4"],
              ["Scalability", "Limited", "GCP scaling", "T4"],
              ["Maintenance", "Self-managed", "Google-managed", "T4"],
              ["Availability SLA", "99%+", "99.5%+", "T4"],
            ], true),

            // Key Benefits Box
            new Paragraph({
              children: [
                new TextRun({ text: "6. Key Migration Benefits", bold: true, size: 28, color: "4F46E5", font: "Arial" }),
              ],
              spacing: { before: 400, after: 200 },
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: "5-8x", bold: true, size: 36, color: "16A34A", font: "Arial" })],
                          alignment: AlignmentType.CENTER,
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: "Faster Response", size: 18, color: "374151", font: "Arial" })],
                          alignment: AlignmentType.CENTER,
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: "8-15s → 1-3s", size: 16, color: "6B7280", font: "Arial" })],
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 100 },
                        }),
                      ],
                      shading: { fill: "F0FDF4", type: ShadingType.CLEAR },
                      borders: {
                        top: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                        bottom: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                        left: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                        right: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                      },
                      margins: { top: 150, bottom: 150, left: 100, right: 100 },
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: "10-15x", bold: true, size: 36, color: "16A34A", font: "Arial" })],
                          alignment: AlignmentType.CENTER,
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: "Faster Inference", size: 18, color: "374151", font: "Arial" })],
                          alignment: AlignmentType.CENTER,
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: "2-4 → 25-40 tok/s", size: 16, color: "6B7280", font: "Arial" })],
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 100 },
                        }),
                      ],
                      shading: { fill: "F0FDF4", type: ShadingType.CLEAR },
                      borders: {
                        top: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                        bottom: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                        left: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                        right: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                      },
                      margins: { top: 150, bottom: 150, left: 100, right: 100 },
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: "2-3x", bold: true, size: 36, color: "16A34A", font: "Arial" })],
                          alignment: AlignmentType.CENTER,
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: "More Users", size: 18, color: "374151", font: "Arial" })],
                          alignment: AlignmentType.CENTER,
                        }),
                        new Paragraph({
                          children: [new TextRun({ text: "1-2 → 3-5 users", size: 16, color: "6B7280", font: "Arial" })],
                          alignment: AlignmentType.CENTER,
                          spacing: { after: 100 },
                        }),
                      ],
                      shading: { fill: "F0FDF4", type: ShadingType.CLEAR },
                      borders: {
                        top: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                        bottom: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                        left: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                        right: { style: BorderStyle.SINGLE, size: 1, color: "86EFAC" },
                      },
                      margins: { top: 150, bottom: 150, left: 100, right: 100 },
                    }),
                  ],
                }),
              ],
            }),

            // Current Server Status
            new Paragraph({
              children: [
                new TextRun({ text: "7. Current Server Status", bold: true, size: 28, color: "4F46E5", font: "Arial" }),
              ],
              spacing: { before: 400, after: 200 },
            }),
            createStyledTable([
              ["Property", "Value"],
              ["Instance Type", "n1-standard-2 + Tesla T4"],
              ["Region", "Singapore (asia-southeast1-b)"],
              ["GPU Memory Used", "~5.5 GB / 15 GB"],
              ["GPU Temperature", "49°C (Healthy)"],
              ["Status", "Online"],
            ]),

            // Recommended Use Cases
            new Paragraph({
              children: [
                new TextRun({ text: "8. Recommended Use Cases", bold: true, size: 28, color: "4F46E5", font: "Arial" }),
              ],
              spacing: { before: 400, after: 200 },
            }),
            createStyledTable([
              ["Use Case", "Recommended Server"],
              ["Production API", "GCP T4 (Current)"],
              ["Real-time Chat", "GCP T4 (Current)"],
              ["Multi-user Application", "GCP T4 (Current)"],
              ["Development/Testing", "CPU Server"],
              ["Batch Processing", "CPU Server"],
              ["Cost-sensitive Low Traffic", "CPU Server"],
            ]),

            // Footer
            new Paragraph({
              border: {
                top: { style: BorderStyle.SINGLE, size: 6, color: "E5E7EB" },
              },
              spacing: { before: 600 },
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: "Generated by Fomoa AI  •  ",
                  size: 18,
                  color: "9CA3AF",
                  font: "Arial",
                }),
                new TextRun({
                  text: "https://fomoa.cloud",
                  size: 18,
                  color: "4F46E5",
                  font: "Arial",
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { before: 200 },
            }),
          ],
        }],
      })

      const blob = await Packer.toBlob(doc)
      saveAs(blob, "Fomoa-AI-Infrastructure-Comparison.docx")
    } catch (error) {
      console.error('Error generating document:', error)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Infrastructure</h2>
            <p className="text-slate-500">
              Fomoa AI 2.0 is powered by GPU-accelerated infrastructure. Compare our previous CPU-based server
              with our current GCP T4 GPU server to see the performance improvements.
            </p>
          </div>
          <button
            onClick={generateDocx}
            disabled={isDownloading}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-800 text-slate-800 rounded-lg transition-colors whitespace-nowrap"
          >
            {isDownloading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Generating...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                Download for Google Docs
              </>
            )}
          </button>
        </div>
      </section>

      {/* Server Badges */}
      <section className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2 px-4 py-2 bg-royal-100 border border-royal-200 rounded-lg">
          <Server className="w-5 h-5 text-slate-500" />
          <span className="text-slate-500">Previous: CPU Server (32GB RAM)</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-600/20 to-green-600/20 border border-primary-500/30 rounded-lg">
          <Cpu className="w-5 h-5 text-primary-400" />
          <span className="text-slate-800 font-medium">Current: GCP T4 GPU</span>
          <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full animate-pulse">ACTIVE</span>
        </div>
      </section>

      {/* Hardware Specifications Table */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Server className="w-5 h-5 text-primary-400" />
          Hardware Specifications
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-3 text-slate-500 font-medium">Specification</th>
                <th className="text-left py-3 text-slate-500 font-medium">Previous Server (CPU)</th>
                <th className="text-left py-3 text-primary-400 font-medium">Current Server (T4 GPU)</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Platform</td>
                <td className="py-3">Dedicated Server</td>
                <td className="py-3 text-primary-400">Google Cloud Platform</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Instance Type</td>
                <td className="py-3">Bare Metal</td>
                <td className="py-3 text-primary-400">n1-standard-2 + Tesla T4</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">CPU Model</td>
                <td className="py-3">AMD EPYC 9354P</td>
                <td className="py-3">Intel Xeon @ 2.20GHz</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">CPU Cores</td>
                <td className="py-3">8 Cores</td>
                <td className="py-3">2 vCPUs (1 core, 2 threads)</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">RAM</td>
                <td className="py-3">32 GB</td>
                <td className="py-3">7.5 GB ECC DDR4</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">GPU</td>
                <td className="py-3 text-slate-400">None</td>
                <td className="py-3 text-green-400 font-medium">NVIDIA Tesla T4</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">GPU Memory (VRAM)</td>
                <td className="py-3 text-slate-400">N/A</td>
                <td className="py-3 text-green-400 font-medium">15 GB GDDR6</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">GPU Architecture</td>
                <td className="py-3 text-slate-400">N/A</td>
                <td className="py-3">Turing (TU104GL)</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">CUDA Version</td>
                <td className="py-3 text-slate-400">N/A</td>
                <td className="py-3">12.2</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Storage</td>
                <td className="py-3">387 GB SSD</td>
                <td className="py-3">100 GB SSD</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Region</td>
                <td className="py-3">—</td>
                <td className="py-3">Singapore (asia-southeast1-b)</td>
              </tr>
              <tr>
                <td className="py-3 font-medium text-slate-800">Operating System</td>
                <td className="py-3">Linux</td>
                <td className="py-3">Debian 12 (Bookworm)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Qwen2.5 Performance Comparison */}
      <section className="bg-gradient-to-r from-primary-600/20 to-green-600/20 rounded-lg p-6 border border-primary-500/30">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Gauge className="w-5 h-5 text-primary-400" />
          Qwen2.5 Performance Comparison
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-3 text-slate-500 font-medium">Metric</th>
                <th className="text-left py-3 text-slate-500 font-medium">Previous (CPU)</th>
                <th className="text-left py-3 text-primary-400 font-medium">Current (T4 GPU)</th>
                <th className="text-left py-3 text-green-400 font-medium">Improvement</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Inference Speed</td>
                <td className="py-3 text-red-400">~2-4 tokens/sec</td>
                <td className="py-3 text-green-400">~25-40 tokens/sec</td>
                <td className="py-3 text-green-400 font-bold">10-15x faster</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Time to First Token</td>
                <td className="py-3 text-red-400">3-8 seconds</td>
                <td className="py-3 text-green-400">0.3-0.8 seconds</td>
                <td className="py-3 text-green-400 font-bold">10x faster</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Context Loading</td>
                <td className="py-3 text-red-400">15-30 seconds</td>
                <td className="py-3 text-green-400">2-5 seconds</td>
                <td className="py-3 text-green-400 font-bold">6x faster</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Response Latency</td>
                <td className="py-3 text-red-400">8-15 seconds</td>
                <td className="py-3 text-green-400">1-3 seconds</td>
                <td className="py-3 text-green-400 font-bold">5-8x faster</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Memory Usage</td>
                <td className="py-3">~20 GB RAM</td>
                <td className="py-3">~5.5 GB VRAM</td>
                <td className="py-3 text-primary-400">GPU offloaded</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">CPU Utilization</td>
                <td className="py-3 text-red-400">100% (all cores)</td>
                <td className="py-3 text-green-400">~10-20%</td>
                <td className="py-3 text-green-400">Lower CPU load</td>
              </tr>
              <tr>
                <td className="py-3 font-medium text-slate-800">Concurrent Users</td>
                <td className="py-3 text-red-400">1-2 max</td>
                <td className="py-3 text-green-400">3-5 users</td>
                <td className="py-3 text-green-400 font-bold">2-3x capacity</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Qwen2.5 Model Variants */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Qwen2.5 Model Variants Compatibility</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-3 text-slate-500 font-medium">Model Variant</th>
                <th className="text-left py-3 text-slate-500 font-medium">Previous (32GB RAM)</th>
                <th className="text-left py-3 text-primary-400 font-medium">Current (15GB VRAM)</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Qwen2.5-3B</td>
                <td className="py-3 text-yellow-400">Works (slow)</td>
                <td className="py-3 text-green-400">Excellent</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Qwen2.5-7B</td>
                <td className="py-3 text-yellow-400">Works (very slow)</td>
                <td className="py-3 text-green-400">Good</td>
              </tr>
              <tr className="border-b border-royal-200 bg-primary-500/10">
                <td className="py-3 font-medium text-primary-400">Qwen2.5-7B-Instruct</td>
                <td className="py-3 text-yellow-400">Works (very slow)</td>
                <td className="py-3 text-green-400 font-medium">Good (Current Model)</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Qwen2.5-14B</td>
                <td className="py-3 text-red-400">Slow, memory pressure</td>
                <td className="py-3 text-yellow-400">Requires Q4 quantization</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Qwen2.5-32B</td>
                <td className="py-3 text-red-400">Not viable</td>
                <td className="py-3 text-yellow-400">Requires Q4 quantization</td>
              </tr>
              <tr>
                <td className="py-3 font-medium text-slate-800">Qwen2.5-72B</td>
                <td className="py-3 text-red-400">Not viable</td>
                <td className="py-3 text-red-400">Not viable</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Resource Utilization */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Resource Utilization</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-3 text-slate-500 font-medium">Resource</th>
                <th className="text-left py-3 text-slate-500 font-medium">Previous Server</th>
                <th className="text-left py-3 text-primary-400 font-medium">Current T4 Server</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Ollama Memory (Idle)</td>
                <td className="py-3">~500 MB RAM</td>
                <td className="py-3">~200 MB RAM + 5.5 GB VRAM</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Ollama Memory (Active)</td>
                <td className="py-3">~20-25 GB RAM</td>
                <td className="py-3">~1 GB RAM + 8-12 GB VRAM</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Model Load Time</td>
                <td className="py-3 text-red-400">30-60 seconds</td>
                <td className="py-3 text-green-400">5-15 seconds</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Power Consumption</td>
                <td className="py-3">~150W (CPU heavy)</td>
                <td className="py-3 text-green-400">27W GPU (49°C idle)</td>
              </tr>
              <tr>
                <td className="py-3 font-medium text-slate-800">Thermal Throttling Risk</td>
                <td className="py-3 text-yellow-400">Medium</td>
                <td className="py-3 text-green-400">Low (GPU well-cooled)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Cost vs Performance */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Cost vs Performance Analysis</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-3 text-slate-500 font-medium">Factor</th>
                <th className="text-left py-3 text-slate-500 font-medium">Previous Server</th>
                <th className="text-left py-3 text-slate-500 font-medium">Current T4 Server</th>
                <th className="text-left py-3 text-primary-400 font-medium">Winner</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Monthly Cost</td>
                <td className="py-3">~$50-100</td>
                <td className="py-3">~$250-350</td>
                <td className="py-3 text-slate-500">Previous</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Performance/Dollar</td>
                <td className="py-3 text-red-400">Low</td>
                <td className="py-3 text-green-400">High</td>
                <td className="py-3 text-green-400 font-bold">T4</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">User Experience</td>
                <td className="py-3 text-red-400">Slow (3-15s)</td>
                <td className="py-3 text-green-400">Fast (~1-3s)</td>
                <td className="py-3 text-green-400 font-bold">T4</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Scalability</td>
                <td className="py-3 text-red-400">Limited</td>
                <td className="py-3 text-green-400">Easy (GCP scaling)</td>
                <td className="py-3 text-green-400 font-bold">T4</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3 font-medium text-slate-800">Maintenance</td>
                <td className="py-3">Self-managed</td>
                <td className="py-3 text-green-400">Google-managed</td>
                <td className="py-3 text-green-400 font-bold">T4</td>
              </tr>
              <tr>
                <td className="py-3 font-medium text-slate-800">Availability SLA</td>
                <td className="py-3">99%+</td>
                <td className="py-3 text-green-400">99.5%+</td>
                <td className="py-3 text-green-400 font-bold">T4</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Migration Benefits Summary */}
      <section className="bg-gradient-to-r from-green-600/20 to-primary-600/20 rounded-lg p-6 border border-green-500/30">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Migration Benefits Summary</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-royal-100/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-green-400">5-8x</div>
            <div className="text-slate-500 text-sm">Faster Response</div>
            <div className="text-slate-400 text-xs mt-1">8-15s → 1-3s</div>
          </div>
          <div className="bg-royal-100/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-green-400">10-15x</div>
            <div className="text-slate-500 text-sm">Faster Inference</div>
            <div className="text-slate-400 text-xs mt-1">2-4 → 25-40 tok/s</div>
          </div>
          <div className="bg-royal-100/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-green-400">2-3x</div>
            <div className="text-slate-500 text-sm">More Users</div>
            <div className="text-slate-400 text-xs mt-1">1-2 → 3-5 concurrent</div>
          </div>
          <div className="bg-royal-100/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-green-400">5x</div>
            <div className="text-slate-500 text-sm">Faster Cold Start</div>
            <div className="text-slate-400 text-xs mt-1">30-60s → 5-15s</div>
          </div>
          <div className="bg-royal-100/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-primary-400">GPU</div>
            <div className="text-slate-500 text-sm">Offloaded Compute</div>
            <div className="text-slate-400 text-xs mt-1">CPU freed for other tasks</div>
          </div>
          <div className="bg-royal-100/50 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-green-400">100%</div>
            <div className="text-slate-500 text-sm">Same Quality</div>
            <div className="text-slate-400 text-xs mt-1">Identical model output</div>
          </div>
        </div>
      </section>

      {/* Current Server Status */}
      <section className="bg-royal-100 rounded-lg p-6 border border-primary-500/30">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          Current Server Status
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4">
            <div className="text-slate-500 text-sm">Instance</div>
            <div className="text-slate-800 font-medium">n1-standard-2 + T4</div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="text-slate-500 text-sm">Region</div>
            <div className="text-slate-800 font-medium">Singapore</div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="text-slate-500 text-sm">GPU Memory</div>
            <div className="text-green-400 font-medium">~5.5 GB / 15 GB</div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="text-slate-500 text-sm">GPU Temperature</div>
            <div className="text-green-400 font-medium">49°C (Healthy)</div>
          </div>
        </div>
      </section>

      {/* Recommended Use Cases */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Recommended Use Cases</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-3 text-slate-500 font-medium">Use Case</th>
                <th className="text-left py-3 text-primary-400 font-medium">Recommended Server</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-3">Development/Testing</td>
                <td className="py-3">CPU Server (32GB)</td>
              </tr>
              <tr className="border-b border-royal-200 bg-primary-500/10">
                <td className="py-3 font-medium text-slate-800">Production API</td>
                <td className="py-3 text-green-400 font-bold">GCP T4 (Current)</td>
              </tr>
              <tr className="border-b border-royal-200 bg-primary-500/10">
                <td className="py-3 font-medium text-slate-800">Real-time Chat</td>
                <td className="py-3 text-green-400 font-bold">GCP T4 (Current)</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3">Batch Processing (non-urgent)</td>
                <td className="py-3">CPU Server</td>
              </tr>
              <tr className="border-b border-royal-200 bg-primary-500/10">
                <td className="py-3 font-medium text-slate-800">Multi-user Application</td>
                <td className="py-3 text-green-400 font-bold">GCP T4 (Current)</td>
              </tr>
              <tr>
                <td className="py-3">Cost-sensitive Low Traffic</td>
                <td className="py-3">CPU Server</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function PricingSection() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Pricing</h2>
        <p className="text-slate-500">
          Simple, transparent pricing based on token usage. No hidden fees or monthly commitments.
          GPU-accelerated inference included at no extra cost.
        </p>
      </section>

      {/* Pricing Card */}
      <section className="bg-gradient-to-br from-primary-600/30 to-purple-600/30 rounded-lg p-8 border border-primary-500/30">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-slate-800 mb-2">Pay As You Go</h3>
          <div className="text-5xl font-bold text-slate-800 mt-4">
            ₹49
            <span className="text-xl text-slate-500 font-normal"> / million tokens</span>
          </div>
          <p className="text-slate-500 mt-4">All features included. T4 GPU acceleration. No monthly fees.</p>

          {/* Features included */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 text-sm">
            <div className="text-center">
              <Cpu className="w-6 h-6 text-primary-400 mx-auto mb-2" />
              <p className="text-slate-800">T4 GPU</p>
            </div>
            <div className="text-center">
              <Image className="w-6 h-6 text-primary-400 mx-auto mb-2" />
              <p className="text-slate-800">Vision</p>
            </div>
            <div className="text-center">
              <Presentation className="w-6 h-6 text-primary-400 mx-auto mb-2" />
              <p className="text-slate-800">PPT Gen</p>
            </div>
            <div className="text-center">
              <Globe className="w-6 h-6 text-primary-400 mx-auto mb-2" />
              <p className="text-slate-800">Hindi</p>
            </div>
          </div>
        </div>
      </section>

      {/* Token Explanation */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Understanding Tokens</h3>
        <div className="space-y-4 text-slate-500">
          <p>
            Tokens are the basic units of text that the model processes. On average:
          </p>
          <ul className="list-disc list-inside space-y-2">
            <li>1 token ~ 4 characters in English</li>
            <li>1 token ~ 0.75 words</li>
            <li>100 tokens ~ 75 words</li>
            <li>1,000 tokens ~ 750 words (about 1.5 pages)</li>
          </ul>
        </div>
      </section>

      {/* Cost Examples */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Cost Examples</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-2 text-slate-500">Use Case</th>
                <th className="text-left py-2 text-slate-500">Tokens</th>
                <th className="text-left py-2 text-slate-500">Cost</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-3">Simple question & answer</td>
                <td className="py-3">~200 tokens</td>
                <td className="py-3 text-green-400">₹0.01</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3">Image analysis</td>
                <td className="py-3">~500 tokens</td>
                <td className="py-3 text-green-400">₹0.02</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3">PPT generation (8 slides)</td>
                <td className="py-3">~1,000 tokens</td>
                <td className="py-3 text-green-400">₹0.05</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3">Document summary (1 page)</td>
                <td className="py-3">~1,500 tokens</td>
                <td className="py-3 text-green-400">₹0.07</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3">Long conversation (10 turns)</td>
                <td className="py-3">~5,000 tokens</td>
                <td className="py-3 text-green-400">₹0.25</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3">Code generation (complex)</td>
                <td className="py-3">~10,000 tokens</td>
                <td className="py-3 text-green-400">₹0.49</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Free Credits */}
      <section className="bg-green-900/30 border border-green-600/50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-green-400 mb-3">Free Credits</h3>
        <p className="text-slate-500">
          New accounts receive <strong className="text-slate-800">₹500 in free credits</strong> upon signup.
          That's approximately <strong className="text-slate-800">10 million tokens</strong> to get started!
        </p>
      </section>

      {/* Billing */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Billing Details</h3>
        <ul className="list-disc list-inside text-slate-500 space-y-2">
          <li>Credits are deducted in real-time after each API call</li>
          <li>Both input (prompt) and output (completion) tokens are counted</li>
          <li>You can monitor usage in your dashboard</li>
          <li>Top up credits anytime from your account</li>
          <li>No expiration on purchased credits</li>
        </ul>
      </section>
    </div>
  )
}

function ErrorsSection() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Error Handling</h2>
        <p className="text-slate-500">
          The API uses standard HTTP status codes and returns detailed error messages in JSON format.
        </p>
      </section>

      {/* Error Format */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Error Response Format</h3>
        <div className="bg-white p-4 rounded-lg">
          <pre className="text-sm text-slate-500">
{`{
  "error": {
    "message": "Description of what went wrong",
    "type": "error_type"
  }
}`}
          </pre>
        </div>
      </section>

      {/* Error Codes */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">HTTP Status Codes</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-2 text-slate-500">Code</th>
                <th className="text-left py-2 text-slate-500">Type</th>
                <th className="text-left py-2 text-slate-500">Description</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-3"><code className="text-red-400">400</code></td>
                <td className="py-3">invalid_request_error</td>
                <td className="py-3">Invalid request format or missing required parameters</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3"><code className="text-red-400">401</code></td>
                <td className="py-3">invalid_api_key</td>
                <td className="py-3">Missing or invalid API key</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3"><code className="text-red-400">402</code></td>
                <td className="py-3">insufficient_quota</td>
                <td className="py-3">Account has insufficient credits</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3"><code className="text-red-400">429</code></td>
                <td className="py-3">rate_limit_exceeded</td>
                <td className="py-3">Too many requests, please slow down</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3"><code className="text-red-400">500</code></td>
                <td className="py-3">api_error</td>
                <td className="py-3">Internal server error</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Rate Limiting */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Rate Limits</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-royal-200">
                <th className="text-left py-2 text-slate-500">Endpoint</th>
                <th className="text-left py-2 text-slate-500">Rate Limit</th>
                <th className="text-left py-2 text-slate-500">Burst</th>
              </tr>
            </thead>
            <tbody className="text-slate-500">
              <tr className="border-b border-royal-200">
                <td className="py-3">/api/v1/chat</td>
                <td className="py-3">2 req/second</td>
                <td className="py-3">5 requests</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3">/api/generate/ppt</td>
                <td className="py-3">10 req/second</td>
                <td className="py-3">5 requests</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3">/api/auth/*</td>
                <td className="py-3">5 req/second</td>
                <td className="py-3">10 requests</td>
              </tr>
              <tr className="border-b border-royal-200">
                <td className="py-3">Other /api/*</td>
                <td className="py-3">10 req/second</td>
                <td className="py-3">20 requests</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Best Practices */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Best Practices</h3>
        <ul className="list-disc list-inside text-slate-500 space-y-2">
          <li>Always check the HTTP status code before processing the response</li>
          <li>Implement exponential backoff for rate limit errors (429)</li>
          <li>Log error responses for debugging</li>
          <li>Handle insufficient credits (402) gracefully with user notification</li>
          <li>Validate input before sending to avoid 400 errors</li>
        </ul>
      </section>

      {/* Example Error Handling */}
      <section className="bg-royal-100 rounded-lg p-6 border border-royal-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Error Handling Example (Python)</h3>
        <div className="bg-white p-4 rounded-lg overflow-x-auto">
          <pre className="text-sm text-slate-500">
{`from openai import OpenAI, APIError, AuthenticationError, RateLimitError

client = OpenAI(
    api_key="YOUR_API_KEY",
    base_url="https://fomoa.cloud/api/v1"
)

try:
    response = client.chat.completions.create(
        model="fomoa-vision-2.0",
        messages=[{"role": "user", "content": "Hello"}]
    )
    print(response.choices[0].message.content)

except AuthenticationError:
    print("Invalid API key. Please check your credentials.")

except RateLimitError:
    print("Rate limit exceeded. Please wait and retry.")

except APIError as e:
    if e.status_code == 402:
        print("Insufficient credits. Please top up your account.")
    else:
        print(f"API error: {e.message}")`}
          </pre>
        </div>
      </section>
    </div>
  )
}
